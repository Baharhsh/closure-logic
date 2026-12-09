---
title: Home
layout: closure-home
permalink: /
custom-foot: closure-home-scripts.html
body-class: closure-landing
nav-search-button: true
---

{% capture intro %}
## Small details, big differences.

A closure decides whether someone can dress on their own, whether a clinician can reach a catheter or port without a full undress, and whether protective gear stays sealed. Closures stand for access, independence, safety, comfort and dignity.

Closure Logic brings commercial products and published patents together in one structured collection, to show how closure design relates to garment function and user needs across adaptive, medical, functional and protective clothing.
{% endcapture %}

{% assign analysis_url = '/analysis.html' | relative_url %}
{% capture intro_actions %}
{% include feature/button.html text="Browse closures" link="#closure-types" color="primary" %}
{% include feature/button.html text="Explore the analysis" link=analysis_url color="outline-primary" %}
{% endcapture %}

{% include feature/closure-home-explorer.html intro=intro actions=intro_actions %}

{% capture about_heading %}
## About the project
{% endcapture %}

{% capture about_content %}
Closure Logic is a 2026 Iowa State University Library Digital Inquiry Fellowship project by Bahar Hashemian Esfahani, Ph.D. in Apparel, Merchandising, and Design, developed under the guidance of Dr. Rachel Eike. It aims to help designers create more inclusive, functional and human-centered clothing.

[Read about the project and methods →]({{ '/about.html' | relative_url }})
{% endcapture %}

{% include feature/closure-home-analysis.html heading="What the collection shows" description="Interactive views of how closures are placed, operated and applied." %}

{% include feature/closure-home-about.html heading=about_heading text=about_content %}
