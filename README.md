# OpS DNA v1.0

**Editor de sequência de DNA humano com base científica real**  
by **Joaquim Pedro de Morais Filho** · [USAcomment.com](https://USAcomment.com)

## Estrutura

```
ops-dna-build/
  app/                 # aplicativo (HTML/JS/CSS + ícone OpS)
  website/             # landing page
  docs/                # tutorial + ciência
  dist/                # OpS DNA.exe (após build)
  main.py              # launcher desktop (pywebview)
  requirements.txt
  build_exe.ps1
```

## Executar

```powershell
cd C:\Users\franc\ops-dna-build
pip install -r requirements.txt
python main.py
```

Ou abra `app\index.html` no navegador.

## Build EXE

```powershell
cd C:\Users\franc\ops-dna-build
powershell -ExecutionPolicy Bypass -File .\build_exe.ps1
```

## Aviso

Uso **educacional**. Não é ferramenta clínica.
