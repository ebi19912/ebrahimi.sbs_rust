#let data = json(sys.inputs.at("data_path"))
#let profile = data.at("profile", default: (:))
#let accent = rgb("#1d4ed8")

#set page(paper: "a4", margin: (x: 1.6cm, y: 1.5cm))
#set text(font: ("Inter", "Liberation Sans", "DejaVu Sans"), size: 9.5pt, fill: rgb("#1f2937"))
#set par(leading: 0.55em)

#let section(title) = [
  #v(0.7em)
  #text(size: 10.5pt, weight: "bold", fill: accent, tracking: 0.06em)[#upper(title)]
  #v(-0.45em)
  #line(length: 100%, stroke: 0.8pt + accent)
  #v(0.25em)
]

// Header
#text(size: 20pt, weight: "bold", fill: rgb("#0f172a"))[#profile.at("full_name", default: "Rohollah Ebrahimi")]
#v(-0.3em)
#text(size: 8.5pt, fill: rgb("#4b5563"))[
  #let parts = ()
  #if profile.at("address", default: none) != none and profile.at("address") != "" { parts.push(profile.at("address")) }
  #if profile.at("email", default: none) != none and profile.at("email") != "" { parts.push(profile.at("email")) }
  #if profile.at("mobile", default: none) != none and profile.at("mobile") != "" { parts.push(profile.at("mobile")) }
  #if profile.at("github", default: none) != none and profile.at("github") != "" { parts.push(profile.at("github")) }
  #if profile.at("linkedin", default: none) != none and profile.at("linkedin") != "" { parts.push(profile.at("linkedin")) }
  #parts.join("  •  ")
]

#if profile.at("about_me", default: none) != none and profile.at("about_me") != "" [
  #section("Summary")
  #profile.at("about_me")
]

#let work = data.at("work", default: ())
#if work.len() > 0 [
  #section("Experience")
  #for item in work [
    #grid(columns: (1fr, auto),
      [*#item.at("title", default: "")* — #text(fill: rgb("#4b5563"))[#item.at("organization", default: "")]],
      text(size: 8.5pt, fill: rgb("#6b7280"))[#item.at("duration", default: "")]
    )
    #if item.at("description", default: none) != none and item.at("description") != "" [
      #v(-0.2em)
      #text(size: 9pt)[#item.at("description")]
    ]
    #v(0.35em)
  ]
]

#let edu = data.at("education", default: ())
#if edu.len() > 0 [
  #section("Education")
  #for item in edu [
    #grid(columns: (1fr, auto),
      [*#item.at("title", default: "")* — #text(fill: rgb("#4b5563"))[#item.at("organization", default: "")]],
      text(size: 8.5pt, fill: rgb("#6b7280"))[#item.at("duration", default: "")]
    )
    #if item.at("description", default: none) != none and item.at("description") != "" [
      #v(-0.2em)
      #text(size: 9pt)[#item.at("description")]
    ]
    #v(0.3em)
  ]
]

#let projects = data.at("projects", default: ())
#if projects.len() > 0 [
  #section("Selected Projects")
  #for p in projects [
    *#p.at("title", default: "")*
    #if p.at("tags", default: none) != none and p.at("tags") != "" [
      #h(0.4em) #text(size: 8pt, fill: accent)[(#p.at("tags"))]
    ]
    \
    #text(size: 9pt)[#p.at("short_description", default: "")]
    #v(0.3em)
  ]
]

#let papers = data.at("papers", default: ())
#if papers.len() > 0 [
  #section("Publications")
  #for item in papers [
    *#item.at("title", default: "")* (#item.at("duration", default: "")) — #item.at("organization", default: "")
    #v(0.25em)
  ]
]

#let honors = data.at("honors", default: ())
#if honors.len() > 0 [
  #section("Honors & Awards")
  #for item in honors [
    - *#item.at("title", default: "")* — #item.at("organization", default: "") (#item.at("duration", default: ""))
  ]
]

#let skills = data.at("skills", default: ())
#if skills.len() > 0 [
  #section("Core Competencies")
  #skills.map(s => s.at("name", default: "")).filter(n => n != "").join("  •  ")
]
