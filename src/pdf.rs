use anyhow::{anyhow, Context, Result};
use serde_json::Value;
use std::path::Path;
use tokio::process::Command;
use uuid::Uuid;

/// Converts simple HTML markup and entities into clean plain text for Typst templates.
fn html_to_plain_text(input: &str) -> String {
    if !input.contains('<') && !input.contains('&') {
        return input.trim().to_string();
    }

    // Normalize common block/line break tags first
    let mut s = input
        .replace("<br>", "\n")
        .replace("<br/>", "\n")
        .replace("<br />", "\n")
        .replace("</p>", "\n")
        .replace("</div>", "\n")
        .replace("</li>", "\n")
        .replace("<li>", "• ")
        .replace("</ul>", "\n")
        .replace("</ol>", "\n");

    // Strip all remaining HTML tags
    let mut out = String::with_capacity(s.len());
    let mut in_tag = false;
    for ch in s.chars() {
        match ch {
            '<' => in_tag = true,
            '>' => in_tag = false,
            _ if !in_tag => out.push(ch),
            _ => {}
        }
    }

    // Decode common HTML entities
    let decoded = out
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
        .replace("&apos;", "'")
        .replace("&nbsp;", " ")
        .replace("&mdash;", "—")
        .replace("&ndash;", "–")
        .replace("&minus;", "−")
        .replace("&bull;", "•");

    // Collapse excessive blank lines & trim each line
    let lines: Vec<&str> = decoded
        .lines()
        .map(|l| l.trim())
        .filter(|l| !l.is_empty())
        .collect();
    s = lines.join("\n");
    s
}

/// Recursively strips HTML from all string values in a JSON object for clean Typst rendering.
fn sanitize_json_for_typst(val: &Value) -> Value {
    match val {
        Value::String(s) => Value::String(html_to_plain_text(s)),
        Value::Array(arr) => Value::Array(arr.iter().map(sanitize_json_for_typst).collect()),
        Value::Object(map) => {
            let mut out = serde_json::Map::new();
            for (k, v) in map {
                out.insert(k.clone(), sanitize_json_for_typst(v));
            }
            Value::Object(out)
        }
        other => other.clone(),
    }
}

/// Renders a Typst template file with JSON data into raw PDF bytes.
/// Uses the `typst` CLI (compiled Rust binary installed inside the container or host).
pub async fn render_typst_pdf(
    typst_bin: &str,
    typst_dir: &Path,
    template_file: &str,
    data: &Value,
) -> Result<Vec<u8>> {
    let template_path = typst_dir.join(template_file);
    if !template_path.exists() {
        return Err(anyhow!(
            "Typst template not found: {}",
            template_path.display()
        ));
    }

    let id = Uuid::new_v4().to_string();
    let tmp_dir = std::env::temp_dir();
    let data_path = tmp_dir.join(format!("ebrahimi_resume_{id}.json"));
    let out_path = tmp_dir.join(format!("ebrahimi_resume_{id}.pdf"));

    let clean_data = sanitize_json_for_typst(data);
    let json_bytes = serde_json::to_vec(&clean_data)?;
    tokio::fs::write(&data_path, &json_bytes)
        .await
        .context("Failed to write temporary Typst JSON data")?;

    let status = Command::new(typst_bin)
        .arg("compile")
        .arg("--root")
        .arg("/")
        .arg("--input")
        .arg(format!("data_path={}", data_path.to_string_lossy()))
        .arg(&template_path)
        .arg(&out_path)
        .output()
        .await;

    let _ = tokio::fs::remove_file(&data_path).await;

    let output = match status {
        Ok(o) => o,
        Err(e) => {
            let _ = tokio::fs::remove_file(&out_path).await;
            return Err(anyhow!(
                "Failed to execute Typst binary ('{typst_bin}'): {e}. Install typst CLI or set TYPST_BIN."
            ));
        }
    };

    if !output.status.success() {
        let _ = tokio::fs::remove_file(&out_path).await;
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(anyhow!("Typst compilation failed: {stderr}"));
    }

    let pdf_bytes = tokio::fs::read(&out_path)
        .await
        .context("Failed to read compiled PDF output")?;
    let _ = tokio::fs::remove_file(&out_path).await;

    Ok(pdf_bytes)
}
