# Oficina Status

Sistema simples para acompanhar carros em uma oficina, substituindo a planilha/documento do Word por uma tela operacional.

## Rodar localmente

1. Instale dependencias:

```bash
npm install
```

2. Configure o banco:

```bash
cp .env.example .env
```

3. Preencha `DATABASE_URL` com a URL do Postgres.

4. Crie as tabelas:

```bash
npm run prisma:push
```

5. Rode:

```bash
npm run dev
```

## Publicar no Railway

1. Crie um serviço a partir deste repositorio.
2. Adicione um Postgres no Railway.
3. Defina `DATABASE_URL` no servico web usando a variavel do Postgres.
4. Use `npm run build` como build command e `npm run start` como start command.
5. Rode `npx prisma db push` uma vez no ambiente para criar as tabelas.
