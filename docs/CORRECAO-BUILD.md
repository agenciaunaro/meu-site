# Correção do build da branch atualizacao-seo-geo

O pacote de validações dependia de dois pacotes anteriores (SEO e GEO, e autoridade do fundador), que não estavam no repositório. Este pacote completa a atualização.

## Adicionar ou substituir
Todos os arquivos deste pacote, nos mesmos caminhos.

## Remover do repositório
- `page.tsx` (na raiz). O conteúdo já está em `app/black-friday-sites/page.tsx`.
- `IllustrativePhoto.tsx` (na raiz). O conteúdo já está em `components/IllustrativePhoto.tsx`.
- A pasta `unaro-alteracoes-validacoes/` inteira. Os 11 arquivos dela já estão nos caminhos corretos.
- `public/.DS_Store` e `studio/.DS_Store`, arquivos do macOS sem uso no site.
