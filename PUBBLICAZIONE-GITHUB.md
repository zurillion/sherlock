# Pubblicazione GitHub e Pages

Repository: https://github.com/zurillion/sherlock

Sito: https://zurillion.github.io/sherlock/

Atlante: https://zurillion.github.io/sherlock/src/memory.html

Il repository conserva la cronologia Git locale e i materiali del progetto:
ricostruzione, prove, analisi, materiali di riferimento, Foggy London e SkoolKit.
La versione corrente esclude file Finder/Windows, cache, credenziali locali,
ambienti virtuali e oggetti di compilazione. I file esclusi già presenti sono
rimasti sul disco; sono stati tolti dall’indice Git. La cronologia preesistente
non è stata riscritta.

Il workflow `.github/workflows/pages.yml` pubblica tramite GitHub Actions dopo
un push su `main` o un avvio manuale, subito e senza eseguire i test: questi hanno un
workflow a parte, `.github/workflows/tests.yml`, che parte solo su richiesta (vedi
sotto). `npm run build:pages` copia `index.html`, `spectrum.html`, `style.css`, `src`,
`data`, `images`, `original` e `illustrated` alla radice di `_site/` per il gioco. Inoltre pubblica sotto
`archivio/` tutti i file tracciati da Git, esclusi `.github/` e `.gitignore`,
con gli stessi percorsi del repository. Sono compresi analisi, disassemblati,
documentazione, strumenti, prove differenziali e materiali di riferimento.
Usare l’elenco Git impedisce di includere cache, credenziali locali ignorate
o file temporanei non tracciati. Il pacchetto è ignorato da Git. Le versioni
delle azioni ufficiali sono fissate a commit verificati.

Un solo gruppo di file non ha la copia sotto `archivio/`: le immagini della versione
illustrata (`sherlock-js/illustrated/images/`, 201 file, circa 220 MB il 27 dicembre 2026),
che stanno già nel sito sotto `illustrated/images/`. Il manifest le elenca tutte, con
l’indirizzo che hanno nel sito; la costruzione controlla che siano uguali ai file di Git.
Per questo le pagine illustrate copiate nell’archivio non mostrano le immagini: vanno
aperte dal sito. GitHub Pages dichiara un limite di 1 GB per sito: con la doppia copia il
pacchetto era di circa 1.047 MB, senza è di circa 828 MB.

Esempi di URL diretti:

- https://zurillion.github.io/sherlock/archivio/sherlock-analisi/LEGGIMI.md
- https://zurillion.github.io/sherlock/archivio/sherlock-analisi/ai/results/npc-ai.asm
- https://zurillion.github.io/sherlock/archivio/sherlock-js/results/resolution-mode/resolution-mode.asm

L’indice completo è https://zurillion.github.io/sherlock/archivio/manifest.json:
per ogni file contiene `path`, `url` relativo ad `archivio/`, `bytes` e `sha256`. Le
immagini illustrate hanno un `url` che comincia con `../illustrated/images/`.
Gli URL codificano correttamente spazi e caratteri speciali. Il manifest serve
alla futura interfaccia di consultazione; al momento non è presente un indice
HTML né un elenco automatico delle directory. I file sono risorse statiche:
il browser può mostrarli o scaricarli secondo il formato.

```sh
git push origin main
```

La suite completa si avvia dalla scheda Actions, «Verify the reconstruction», oppure con:

```sh
gh workflow run tests.yml
```

Va avviata dopo un gruppo di correzioni, e sempre dopo una modifica alle regole in
`sherlock-js/src`. Un errore non ritira la versione già online: va corretto con un altro push.

È possibile seguire il deploy dalla scheda Actions del repository. Il server
locale sulla porta 8768 rimane indipendente e non richiede riavvio per pubblicare.

Su Pages funziona il motore JavaScript autonomo. Il selettore Z80 è disabilitato
perché richiede il relativo server locale. Per trasferire una partita dal sito
locale al sito pubblico, usare **Salva partita** e poi **Carica partita**:
i browser conservano separatamente lo stato dei due indirizzi.

Il lavoro di reverse engineering prosegue dopo il superamento di 5D29 sul confine A029, come indicato
in `sherlock-js/RIPRESA-GAMEPLAY.md`. La pubblicazione non estende la copertura
del gameplay o la certificazione dei finali.
