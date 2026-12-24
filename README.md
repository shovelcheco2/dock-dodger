# Dock Dodger

[![Versão](https://img.shields.io/github/v/release/shovelcheco2/dock-dodger?label=vers%C3%A3o)](https://github.com/shovelcheco2/dock-dodger/releases/latest)
[![GNOME](https://img.shields.io/badge/GNOME-45--50-informational)](#requisitos)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-green)](LICENSE)

Extensão do GNOME que impede janelas novas de abrirem atrás do dock ou fora da tela.

- Janela nova que não cabe na tela é reduzida e movida para a área útil
- Move o mínimo necessário e só reduz quando precisa
- Confere de novo logo depois de abrir, para apps que mudam de tamanho
- Não mexe em janelas maximizadas, em tela cheia ou que você arrastou
- Funciona com o dock sempre visível do Ubuntu
- Corrige janela que não vai para a metade da tela ao ser encostada na lateral

## O problema

Alguns apps abrem com o tamanho ou a posição da última vez, ou com um tamanho
fixo maior que a tela. Em notebooks e com o dock sempre visível do Ubuntu, a
janela acaba com a barra de título fora da tela ou com a parte de baixo
escondida atrás do dock, e é preciso arrastar ou maximizar para conseguir usar.

## Como funciona

Quando uma janela abre, o Dock Dodger confere se ela cabe na área útil do monitor,
que é a tela sem o painel superior e sem o dock. Se não couber, a janela é
reduzida até caber e movida o mínimo necessário. Janelas que já cabem não são
tocadas.

A conferência se repete pouco depois da abertura, porque alguns apps, como os
feitos em Electron, mudam de tamanho logo depois de aparecer.

No Ubuntu, a divisão da tela é feita pela extensão Tiling Assistant. Quando a
janela solta já tem o tamanho exato de meia tela, ela é marcada como encostada
mas não sai do lugar. O Dock Dodger percebe a diferença e a leva para a posição
certa, respeitando as margens configuradas.

Ficam de fora do ajuste ao abrir:

- janelas maximizadas, em tela cheia ou minimizadas;
- janelas que o app não deixa mover;
- janelas já abertas, ou que você mesmo arrastar para fora da área útil depois.

Janelas que o app não deixa redimensionar só são movidas.

## Instalação

```bash
curl -fsSL https://raw.githubusercontent.com/shovelcheco2/dock-dodger/main/instalar.sh | bash
```

Depois saia e entre de novo: no Wayland, o GNOME só carrega extensões novas
no login. Rode o mesmo comando para atualizar.

Pelo repositório:

```bash
git clone https://github.com/shovelcheco2/dock-dodger.git
cd dock-dodger
./instalar.sh
```

Desinstalar: `./instalar.sh --remover`, ou
`curl -fsSL https://raw.githubusercontent.com/shovelcheco2/dock-dodger/main/instalar.sh | bash -s -- --remover`.

### Requisitos

GNOME Shell 45 a 50. Testado no GNOME 50 (Ubuntu 26.04), com o Ubuntu Dock.

## Créditos

Desenvolvido com auxílio de ferramentas de IA.

## Licença

[MIT](LICENSE)
