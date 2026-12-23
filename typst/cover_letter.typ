#let data = json(sys.inputs.at("data_path"))
#let profile = data.at("profile", default: (:))

#set page(paper: "a4", margin: (x: 2.2cm, y: 2.0cm))
#set text(font: ("Inter", "Liberation Sans", "DejaVu Sans"), size: 10.5pt, fill: rgb("#1f2937"))
#set par(leading: 0.7em, spacing: 1.0em)

#text(size: 16pt, weight: "bold", fill: rgb("#0f172a"))[#profile.at("full_name", default: "Rohollah Ebrahimi")]
\
#text(size: 9pt, fill: rgb("#4b5563"))[#profile.at("address", default: "") • #profile.at("email", default: "") • #profile.at("mobile", default: "")]
#v(0.4em)
#line(length: 100%, stroke: 0.8pt + rgb("#1d4ed8"))
#v(1.2em)

#if data.at("date", default: none) != none [#data.at("date")]
\
#if data.at("company", default: none) != none [*#data.at("company")*]
\
#v(0.6em)
#data.at("cover_letter", default: data.at("body", default: ""))
#v(1.5em)
Sincerely,
\
*#profile.at("full_name", default: "Rohollah Ebrahimi")*
