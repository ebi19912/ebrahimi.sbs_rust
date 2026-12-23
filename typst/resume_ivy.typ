#let data = json(sys.inputs.at("data_path"))
#let profile = data.at("profile", default: (:))

#set page(paper: "a4", margin: (x: 1.9cm, y: 1.7cm))
#set text(font: ("Liberation Serif", "DejaVu Serif", "Georgia"), size: 10pt, fill: rgb("#111111"))

#align(center)[
  #text(size: 18pt, weight: "bold")[#upper(profile.at("full_name", default: "Rohollah Ebrahimi"))]
  \
  #text(size: 9pt)[#profile.at("address", default: "") | #profile.at("email", default: "") | #profile.at("linkedin", default: "")]
]
#line(length: 100%, stroke: 1pt + black)

#let section(title) = [
  #v(0.6em)
  #text(size: 10.5pt, weight: "bold")[#smallcaps(title)]
  #v(-0.4em)
  #line(length: 100%, stroke: 0.4pt + black)
]

#for (label, key) in (("Education", "education"), ("Academic & Professional Experience", "work"), ("Publications", "papers"), ("Honors & Awards", "honors")) {
  let items = data.at(key, default: ())
  if items.len() > 0 [
    #section(label)
    #for item in items [
      #grid(columns: (1fr, auto), [*#item.at("title", default: "")*, #emph(item.at("organization", default: ""))], [#item.at("duration", default: "")])
      #if item.at("description", default: none) != none and item.at("description") != "" [#text(size: 9.2pt)[#item.at("description")]]
      #v(0.25em)
    ]
  ]
}

#let skills = data.at("skills", default: ())
#if skills.len() > 0 [
  #section("Technical Competencies")
  #skills.map(s => s.at("name", default: "")).filter(n => n != "").join(", ")
]
