#let data = json(sys.inputs.at("data_path"))
#let profile = data.at("profile", default: (:))

#set page(paper: "a4", margin: (x: 1.7cm, y: 1.6cm))
#set text(font: ("Inter", "Liberation Sans", "DejaVu Sans"), size: 9.5pt, fill: rgb("#111111"))

#text(size: 20pt, weight: "bold")[#profile.at("full_name", default: "Rohollah Ebrahimi")]
\
#text(size: 8.5pt, fill: rgb("#555555"))[#profile.at("address", default: "") | #profile.at("email", default: "") | #profile.at("github", default: "")]

#let section(title) = [
  #v(0.7em)
  #text(size: 9pt, weight: "bold", tracking: 0.12em)[#upper(title)]
  #v(-0.4em)
  #line(length: 100%, stroke: 0.5pt + rgb("#cccccc"))
]

#if profile.at("about_me", default: none) != none and profile.at("about_me") != "" [
  #section("Summary")
  #profile.at("about_me")
]

#for (label, key) in (("Experience", "work"), ("Education", "education"), ("Publications", "papers")) {
  let items = data.at(key, default: ())
  if items.len() > 0 [
    #section(label)
    #for item in items [
      *#item.at("title", default: "")* | #item.at("organization", default: "") | #text(fill: rgb("#666666"))[#item.at("duration", default: "")]
      \
      #text(size: 9pt)[#item.at("description", default: "")]
      #v(0.3em)
    ]
  ]
}

#let skills = data.at("skills", default: ())
#if skills.len() > 0 [
  #section("Skills")
  #skills.map(s => s.at("name", default: "")).filter(n => n != "").join(" · ")
]
