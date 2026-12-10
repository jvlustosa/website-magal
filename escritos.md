---
layout: page
title: Escritos
kicker: Capítulos
lead: A jornada escrita em primeira pessoa. Cada texto é um capítulo. O original completo vive no Substack.
permalink: /escritos/
description: Textos de Daniel Magalhães sobre concursos, ITA, IME, Força Aérea, SEFAZ e a volta às provas.
---

<div class="cards">
{% for post in site.posts %}
<a class="card" href="{{ post.url | relative_url }}">
  <span class="card-date">{{ post.date | date: '%m/%Y' }}</span>
  <h3>{{ post.title }}</h3>
  <p>{{ post.description }}</p>
</a>
{% endfor %}
</div>

<p class="cta-row">{% include cta-substack.html label="Assinar no Substack" %} {% include cta-whatsapp.html %}</p>
