# GYMagotchi

## Prvé nastavenie (raz)
1. Na GitHube vytvor **verejný** repozitár `GYMagotchi`.
2. Settings → Secrets and variables → Actions → New repository secret
   - Name: `SIGNING_KEY`
   - Secret: celý obsah súboru `SIGNING_KEY.txt`
3. Nahraj do repozitára obsah tohto ZIPu (aj priečinok `.github`).
4. Počkaj pár minút, v **Releases** sa objaví `GYMagotchi.apk`. Stiahni a nainštaluj.

## Nová verzia
Nahraj zmenené súbory do vetvy `main`. Appka ponúkne aktualizáciu na úvodnej obrazovke.

`SIGNING_KEY.txt` si odlož a nikdy ho nenahrávaj do repozitára. Bez neho sa appka nedá aktualizovať.
