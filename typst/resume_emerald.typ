#let data = json(sys.inputs.at("data_path"))
#let profile = data.at("profile", default: (:))
#let accent = rgb("#059669")

#set page(paper: "a4", margin: (x: 1.5cm, y: 1.4cm))
#set text(font: ("Inter", "Liberation Sans", "DejaVu Sans"), size: 9.5pt, fill: rgb("#111827"))

#rect(width: 100%, fill: rgb("#ecfdf5"), inset: 12pt, radius: 4pt, stroke: (left: 3pt + accent))[
  #text(size: 19pt, weight: "bold", fill: rgb("#064e3b"))[#profile.at("full_name", default: "Rohollah Ebrahimi")]
  \
  #text(size: 8.5pt, fill: rgb("#065f46"))[
    #profile.at("address", default: "") • #profile.at("email", default: "") • #profile.at("github", default: "")
  ]
]

#let section(title) = [
  #v(0.65em)
  #text(size: 10pt, weight: "bold", fill: accent)[#upper(title)]
  #line(length: 100%, stroke: 0.7pt + accent)
]

#if profile.at("about_me", default: none) != none and profile.at("about_me") != "" [
  #section("Profile")
  #profile.at("about_me")
]

#for (label, key) in (("Experience", "work"), ("Education", "education"), ("Publications", "papers"), ("Honors", "honors")) {
  let items = data.at(key, default: ())
  if items.len() > 0 [
    #section(label)
    #for item in items [
      #grid(columns: (1fr, auto), [*#item.at("title", default: "")* — #item.at("organization", default: "")], text(size: 8.5pt, fill: rgb("#6b7280"))[#item.at("duration", default: "")])
      #if item.at("description", default: none) != none and item.at("description") != "" [#text(size: 9pt)[#item.at("description")]]
      #v(0.25em)
    ]
  ]
}

#let projects = data.at("projects", default: ())
#if projects.len() > 0 [
  #section("Projects")
  #for p in projects [
    *#p.at("title", default: "")* — #text(size: 9pt)[#p.at("short_description", default: "")]
    #v(0.2em)
  ]
]

#let skills = data.at("skills", default: ())
#if skills.len() > 0 [
  #section("Skills")
  #skills.map(s => s.at("name", default: "")).filter(n => n != "").join("  •  ")
]
