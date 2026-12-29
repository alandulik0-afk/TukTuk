# Google Play release notes — Matplaneraren

## App listing draft

**App name:** Matplaneraren

**Short description:** Planera veckans måltider, upptäck recept och samla allt på en inköpslista.

**Full description:**

Matplaneraren hjälper dig att organisera vardagens måltider på ett enkelt sätt.

• Skapa en veckoplan med frukost, lunch och middag.
• Byt ut enskilda måltider och välj recept själv.
• Sök bland svenska recept och ingredienser.
• Anpassa receptförslagen efter kostinriktning.
• Filtrera bort ingredienser som är markerade med valda allergener.
• Skapa en samlad inköpslista och ändra antal portioner.
• Spara veckoplanen lokalt på enheten.

Appen kräver inget konto. Dina inställningar och din veckoplan sparas lokalt på enheten.

Allergenfilter är endast ett hjälpmedel. Kontrollera alltid ingrediensförteckningar och information om spår av allergener på varje produkt. Appen kan inte garantera att ett recept är fritt från allergener.

## Tekniskt

- Android package ID: `se.matplaneraren.app`
- Android wrapper: Capacitor 8
- Web build: Vite
- Data: localStorage på enheten; inget konto eller app-backend används
- Privacy policy page: `/privacy-policy.html`

## Innan publicering

1. Bestäm och kontrollera att package ID är ledigt och ska användas permanent. Package ID kan inte enkelt bytas efter publicering.
2. Lägg till en riktig kontaktadress för utgivaren i integritetspolicyn.
3. Publicera integritetspolicyn på en stabil offentlig HTTPS-adress och ange den i Play Console.
4. Skapa appikon (512 × 512), feature graphic (1024 × 500) och skärmbilder från en riktig appversion.
5. Fyll i Play Console-formulären sanningsenligt: appåtkomst, annonser, målgrupp, innehållsklassificering, dat säkerhet och eventuella policydeklarationer.
6. Testa appen på flera Android-enheter och kontrollera att alla recept, menyer och inköpslistor fungerar.
7. Ladda upp den signerade Android App Bundle-filen (`.aab`) till en testkanal innan produktionspublicering.

## Byggflöde

GitHub Actions-workflowen `.github/workflows/android-build.yml` bygger en test-APK vid pull request och manuell körning. Den kan även bygga en signerad Play Store-`.aab` när samtliga signeringshemligheter finns konfigurerade i repositoryts Actions-secrets:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Keystore-filen är appens långsiktiga signeringsnyckel. Förvara den säkert och dela den aldrig i källkoden eller i en chatt. Om signeringsnyckeln förloras kan framtida appuppdateringar bli problematiska.

**Status:** Projektet är förberett för Android-bygge, men det är inte publicerat på Google Play. En signerad `.aab` finns inte förrän byggflödet körts med giltiga signeringshemligheter och artefakten har verifierats.
