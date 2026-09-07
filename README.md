# A3 COMPUTAÇÃO GRÁFICA

## Contextualização da ideia

Criar uma experiência virtual que explica a utilização e funcionamento de periféricos, enquanto você interage diretamente com eles, como por exemplo o que é feito em Astro Bot. A ideia é entregar um projeto funcional e com experiência imersiva. Utilizando principalmente a computação gráfica.

Porque? Para alinharmos ideias e gostos pessoais com esforço acadêmico.

Para alcançarmos este resultado, a ideia inicial é criar a nossa própria engine que consiga suprir isso, com os parâmetros de refração de luz para geração de cores e transparência de ambientes, não utilização linear de RGB. Também com um sistema de áudio octa-direcional.

Porque? Para entregar um sistema fisicamente coerente e diferencial e não apenas um sistema básico e comum. Além de nos dar maior liberdade para lidar com necessidades e features.

Em contrapartida, para termos protótipos antes da nossa engine estar pronta, e caso seja necessário dar um rollback no projeto mantendo ele mais pé no chão, haverá também a utilização de three.js para criação de protótipos e utilização da engine.

Porque? Pois é um open source capaz de entregar o que precisamos e buscamos para criar essa experiência imersiva com a utilização de computação gráfica.

## Arquitetura para o projeto

Inicialmente, utilizaremos 5 camadas para construção da nossa engine. Camada 1, núcleo matemático. Camada 2, gameloop. Camada 3, sistema de física. Camada 4, render. Camada 5, integração física com o render. Realizando a criação do sistema de áudio octa-direcional, junto à arquitetura das 5 camadas, interagindo principalmente com o núcleo matemático e físico para retornos sonoros e não apenas visuais.

Enquanto em paralelo, utilizando o sistema de sprints, construiremos a ideia do jogo imersivo quanto a periféricos de computação - monitor, fone, teclado e mouse.

## Membros:
> Diogo Rafael Varela Butzke - 172316253

> José Elias Soares Galvão - 172313623

> Felipe André Tanello - 172310311

> Gabriel Gomes Fernandes - 172317728
