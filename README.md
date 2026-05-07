# Eservis Operator Paneli

Bu repo Eservis ucun sade operator paneli prototipini saxlayir. Panel brauzerde
Vanilla JavaScript ile isleyir ve lokal olaraq `localStorage`-da state saxlayir.

## Funksiyalar

- Operator oz hesabi ile daxil olur.
- Operator musait/mesgul statusunu deyisir.
- Operator yeni sifaris yaradir ve uygun ustaya yonlendirir.
- Operator musteri mesajlarina cavab verir.
- Operator zeng siyahisina baxir ve zeng statusunu yenileyir.

## Demo hesablar

| Operator | Email | Sifre |
| --- | --- | --- |
| Aysel Operator | `aysel@eservis.local` | `operator123` |
| Rauf Operator | `rauf@eservis.local` | `operator123` |

## Isletme

Statik fayllari istediyiniz lokal server ile acin. Meselen:

```bash
python3 -m http.server 8000
```

Sonra `http://localhost:8000` unvanina daxil olun.

## Test

```bash
npm test
```
