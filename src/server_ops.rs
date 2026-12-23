use serde_json::{json, Value};
use sysinfo::{Disks, Networks, System};
use tokio::process::Command;

pub fn get_system_metrics() -> Value {
    let mut sys = System::new_all();
    sys.refresh_all();

    let uptime = System::uptime();
    let days = uptime / 86400;
    let hours = (uptime % 86400) / 3600;
    let mins = (uptime % 3600) / 60;
    let uptime_human = if days > 0 {
        format!("{days}d {hours}h {mins}m")
    } else {
        format!("{hours}h {mins}m")
    };

    let os_info = format!(
        "{} {}",
        System::name().unwrap_or_else(|| "Linux".to_string()),
        System::os_version().unwrap_or_default()
    );

    let cpu_percent = sys.global_cpu_usage();
    let cpu_cores_logical = sys.cpus().len();
    let cpu_cores_physical = sys.physical_core_count().unwrap_or(cpu_cores_logical);
    let per_cpu: Vec<f32> = sys.cpus().iter().map(|c| c.cpu_usage()).collect();
    let load = System::load_average();

    let ram_total = sys.total_memory();
    let ram_used = sys.used_memory();
    let ram_free = sys.available_memory();
    let ram_percent = if ram_total > 0 {
        (ram_used as f64 / ram_total as f64 * 1000.0).round() / 10.0
    } else {
        0.0
    };

    let swap_total = sys.total_swap();
    let swap_used = sys.used_swap();
    let swap_percent = if swap_total > 0 {
        (swap_used as f64 / swap_total as f64 * 1000.0).round() / 10.0
    } else {
        0.0
    };

    let disks = Disks::new_with_refreshed_list();
    let mut partitions = Vec::new();
    let mut primary_disk_percent = 0.0;
    let mut primary_disk_total = 0u64;
    let mut primary_disk_used = 0u64;
    let mut primary_disk_free = 0u64;

    for d in disks.list() {
        let total = d.total_space();
        let avail = d.available_space();
        let used = total.saturating_sub(avail);
        let pct = if total > 0 {
            (used as f64 / total as f64 * 1000.0).round() / 10.0
        } else {
            0.0
        };
        let mount = d.mount_point().to_string_lossy().to_string();
        if mount == "/" || mount == "C:\\" || mount == "D:\\" {
            primary_disk_percent = pct;
            primary_disk_total = total;
            primary_disk_used = used;
            primary_disk_free = avail;
        }
        partitions.push(json!({
            "device": d.name().to_string_lossy(),
            "mountpoint": mount,
            "fstype": d.file_system().to_string_lossy(),
            "total_gb": ((total as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "used_gb": ((used as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "free_gb": ((avail as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "percent": pct,
        }));
    }

    let networks = Networks::new_with_refreshed_list();
    let mut bytes_sent = 0u64;
    let mut bytes_recv = 0u64;
    for (_, data) in networks.list() {
        bytes_sent += data.total_transmitted();
        bytes_recv += data.total_received();
    }

    json!({
        "os_info": os_info,
        "uptime_seconds": uptime,
        "uptime_human": uptime_human,
        "hostname": System::host_name().unwrap_or_else(|| "server".to_string()),
        "cpu": {
            "percent": (cpu_percent as f64 * 10.0).round() / 10.0,
            "cores_logical": cpu_cores_logical,
            "cores_physical": cpu_cores_physical,
            "per_cpu": per_cpu,
            "load_avg": [
                (load.one * 100.0).round() / 100.0,
                (load.five * 100.0).round() / 100.0,
                (load.fifteen * 100.0).round() / 100.0,
            ]
        },
        "memory": {
            "total_gb": ((ram_total as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "used_gb": ((ram_used as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "free_gb": ((ram_free as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "percent": ram_percent,
            "swap_total_gb": ((swap_total as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "swap_used_gb": ((swap_used as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "swap_percent": swap_percent,
        },
        "disk": {
            "total_gb": ((primary_disk_total as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "used_gb": ((primary_disk_used as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "free_gb": ((primary_disk_free as f64 / 1_073_741_824.0) * 100.0).round() / 100.0,
            "percent": primary_disk_percent,
            "partitions": partitions,
        },
        "network": {
            "sent_mb": ((bytes_sent as f64 / 1_048_576.0) * 100.0).round() / 100.0,
            "recv_mb": ((bytes_recv as f64 / 1_048_576.0) * 100.0).round() / 100.0,
        }
    })
}

pub async fn run_cmd_capture(program: &str, args: &[&str]) -> (bool, String) {
    match Command::new(program).args(args).output().await {
        Ok(out) => {
            let stdout = String::from_utf8_lossy(&out.stdout).to_string();
            let stderr = String::from_utf8_lossy(&out.stderr).to_string();
            if out.status.success() {
                (true, stdout)
            } else {
                (
                    false,
                    if stderr.trim().is_empty() {
                        stdout
                    } else {
                        stderr
                    },
                )
            }
        }
        Err(e) => (false, format!("Command unavailable ({program}): {e}")),
    }
}

pub async fn fail2ban_status() -> Value {
    let (ok, out) = run_cmd_capture("fail2ban-client", &["status"]).await;
    json!({ "available": ok, "raw": out })
}

pub async fn fail2ban_action(action: &str, jail: &str, ip: &str) -> (bool, String) {
    let cmd = if action == "ban" { "banip" } else { "unbanip" };
    run_cmd_capture("fail2ban-client", &["set", jail, cmd, ip]).await
}

pub async fn ufw_status() -> Value {
    let (ok, out) = run_cmd_capture("ufw", &["status", "numbered"]).await;
    json!({ "available": ok, "raw": out })
}

pub async fn docker_containers() -> Value {
    let (ok, out) = run_cmd_capture(
        "docker",
        &[
            "ps",
            "-a",
            "--format",
            "{{.ID}}\t{{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}",
        ],
    )
    .await;
    if !ok {
        return json!({ "available": false, "containers": [], "error": out });
    }
    let containers: Vec<Value> = out
        .lines()
        .filter(|l| !l.trim().is_empty())
        .map(|line| {
            let p: Vec<&str> = line.split('\t').collect();
            json!({
                "id": p.first().copied().unwrap_or(""),
                "name": p.get(1).copied().unwrap_or(""),
                "image": p.get(2).copied().unwrap_or(""),
                "status": p.get(3).copied().unwrap_or(""),
                "ports": p.get(4).copied().unwrap_or(""),
            })
        })
        .collect();
    json!({ "available": true, "containers": containers })
}

pub async fn docker_action(action: &str, container_id: &str) -> (bool, String) {
    if !["start", "stop", "restart"].contains(&action) {
        return (false, "Invalid docker action".to_string());
    }
    run_cmd_capture("docker", &[action, container_id]).await
}

pub async fn docker_logs(container_id: &str, lines: &str) -> (bool, String) {
    run_cmd_capture("docker", &["logs", "--tail", lines, container_id]).await
}

pub async fn read_log_tail(log_type: &str, max_lines: usize) -> String {
    let path = match log_type {
        "fail2ban" => "/var/log/fail2ban.log",
        "auth" => "/var/log/auth.log",
        "nginx_error" => "/var/log/nginx/error.log",
        "nginx_access" => "/var/log/nginx/access.log",
        _ => "/var/log/syslog",
    };
    match tokio::fs::read_to_string(path).await {
        Ok(content) => {
            let lines: Vec<&str> = content.lines().collect();
            let start = lines.len().saturating_sub(max_lines);
            lines[start..].join("\n")
        }
        Err(e) => format!("Log file not accessible ({path}): {e}"),
    }
}
