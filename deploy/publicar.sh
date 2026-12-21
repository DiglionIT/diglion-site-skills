#!/bin/sh
set -eu

cd "$(dirname "$0")/.."

echo "1/3 Construindo as imagens"
docker compose build

echo "2/3 Conferindo o conteúdo antes de trocar a versão no ar"
docker compose run --rm --no-deps api node --input-type=module -e "
import { FonteEmArquivos } from '/app/apps/api/dist/modules/catalogo/infrastructure/fonte-em-arquivos.js';
await new FonteEmArquivos({ pasta: process.env.CONTEUDO_DIR }).carregar();
console.log('Conteúdo conferido.');
"

if [ "${1:-}" = "--so-conferir" ]; then
  exit 0
fi

echo "3/3 Trocando a versão no ar"
docker compose up -d --wait
docker compose ps
