---
layout: page
permalink: /publications/
title: publications
description: Peer-reviewed journal articles, conference proceedings & presentations, and patents in reversed chronological order.
nav: true
nav_order: 2
---

<!-- _pages/publications.md -->

<!-- Bibsearch Feature -->

{% include bib_search.liquid %}

<div class="publications">

<h2>Journal Articles</h2>
<p><small><sup>†</sup> Equal contribution &nbsp;&nbsp; <sup>*</sup> Corresponding author</small></p>
{% bibliography --query @article %}

<h2 class="mt-5">Conference Proceedings & Presentations</h2>
{% bibliography --query @inproceedings %}

<h2 class="mt-5">Patents</h2>
{% bibliography --query @misc %}

</div>
