---
title: Analysis
layout: about
permalink: /analysis.html
custom-foot: closure-analysis-scripts.html
toc-max-heading: 2
---

# Collection Analysis

{% capture analysis_intro %}
An interactive exploration of closure mechanisms across adaptive, medical, protective, performance, and other functional wearables. The visualizations examine how closure types, locations, methods of operation, functional purposes, and user needs relate to wearable product design.
{% endcapture %}

{% capture analysis_methodology %}
## Analytical Methodology

The analysis examines documented closure records in the Closure Logic collection, including commercial products and published patents. Individual closure records are the primary unit of analysis. Associated garment records provide design context and are excluded from primary statistical counts to avoid double counting. A garment may be represented by multiple closure records when it incorporates distinct mechanisms.

Metadata are analyzed using the project’s controlled vocabulary. Apparel-category comparisons use the primary apparel category. A record may contribute to more than one classification where multiple values are documented; therefore, category totals and percentages may exceed the total number of records and 100%, respectively. Missing classifications are not inferred and are identified where relevant to the analysis.

For comparative analysis, the defined closure types are organized into eight analytical families based on their modes of engagement or operation. These families are interpretive groupings rather than additional controlled-vocabulary terms. Expected counts are calculated using records with documented values for both compared fields, under an assumption of independence. Empty combinations meeting the expected-count threshold identify patterns for further investigation, not statistically significant results or confirmed market gaps.

The visualizations describe patterns within this documented collection. They do not establish market prevalence, causal relationships, or independently validated product performance. Co-occurrence of mechanisms is assessed by grouping linked records with matching garment names and brands; this does not independently establish that mechanisms are present on the same product variant.
{% endcapture %}

{% include feature/closure-analysis.html intro=analysis_intro methodology=analysis_methodology %}
