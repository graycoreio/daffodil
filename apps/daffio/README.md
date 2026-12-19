## Daff.io

### Getting Started
1. Create a `.env` in your working directory with the absolute path to your daffodil project root set to `DAFF_ROOT`. For example:
```bash
echo "DAFF_ROOT=/workspace/daffodil" >> .env
```
2. Build the daffio app:
```bash 
npx nx run @daffodil/daffio:build
```
3. Serve app:
```bash 
npx nx serve @daffodil/daffio
```

If you're using a dev container, you'll need to run:
```bash
npx nx serve @daffodil/daffio --host 0.0.0.0
```

4. Navigate to `localhost:4200` in your browser of choice

### Project Overview
Daff.io is the web application that explains the features of `@daffodil` and house the documentation of `@daffodil`.
