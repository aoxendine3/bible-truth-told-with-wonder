# Bundled open data

Everything below ships inside the app (`public/bibles` and `public/study`) and works offline.
The app's own code is not covered by these licences; each data set keeps its own.

| Data | Where in the app | Source | Licence |
|---|---|---|---|
| Hebrew and Greek word-by-word text (TAHOT, TAGNT) | `public/study/interlinear` | STEPBible Data, Tyndale House Cambridge — https://github.com/STEPBible/STEPBible-Data | CC BY 4.0 |
| Brief lexicons TBESH (Hebrew, based on BDB) and TBESG (Greek, based on Abbott-Smith) | `public/study/lexicon-*.json` | STEPBible Data | CC BY 4.0 |
| Strong's Hebrew and Greek dictionaries with KJV renderings | `public/study/strongs.json` | Open Scriptures — https://github.com/openscriptures/strongs | CC BY-SA (this converted file is shared under the same licence) |
| Church Fathers and historic commentary, by verse | `public/study/fathers` | Historical Christian Faith Commentaries Database — https://github.com/HistoricalChristianFaith/Commentaries-Database | Public domain. Only excerpts with a public-domain source link and an author before 1900 are included; the database's fair-use excerpts are left out. |
| Easton's, Smith's, Hastings', Hitchcock's and Schaff's Bible dictionaries | `public/study/dictionary` | NEUU Bible Dictionary Dataset — https://github.com/neuu-org/bible-dictionary-dataset | Texts public domain; dataset CC BY 4.0 |
| Bible places with coordinates | `public/study/places.json` | OpenBible.info Bible Geocoding Data — https://github.com/openbibleinfo/Bible-Geocoding-Data | CC BY 4.0 |
| Cross-references | `public/xrefs.json` | OpenBible.info — https://www.openbible.info/labs/cross-references/ | CC BY |
| 22 translations and original-language texts (KJV, BSB, NHEB, ASV, YLT, Rotherham, Darby, Webster, ACV, BBE, JPS 1917, Douay-Rheims, Geneva 1599, Tyndale, Wycliffe, Noyes, Twentieth Century NT, Westminster Leningrad Codex, Byzantine, Textus Receptus, Clementine Vulgate) | `public/bibles` | scrollmapper Bible Databases — https://github.com/scrollmapper/bible_databases | Public domain |
| SR Greek New Testament | `public/bibles/srgnt` | Center for New Testament Restoration, via scrollmapper | CC BY 4.0 |

Changes made: files were converted to compact JSON (one file per book or chapter), whitespace was normalised and
editorial marks (¶ ˚) are stripped when shown. No wording was altered.
