# Fallbacks i límits de la comparació visual

Les dues comparacions visuals del flux d’avaluació utilitzen `callVisionModel`, amb aquesta cadena per defecte:

1. `gemini-3.5-flash-lite`
2. `gemini-3.1-flash-lite`
3. `gemini-3.6-flash`
4. `gemini-3.8-flash`

Al servidor es pot definir l’ordre de preferència amb `GEMINI_VISION_MODELS`, separant identificadors per comes. Aquesta variable no elimina les alternatives integrades: els models per defecte s’afegeixen com a reserves automàtiques. El prefix opcional `models/` es normalitza. `gemini-2.5-flash-lite` s’omet perquè Gemini pot rebutjar-lo en projectes nous; el missatge d’error recomana `gemini-3.5-flash-lite`. Els errors `429`, `503`, `403` i `404` posen el model temporalment en quarantena i el servei continua amb el següent. La cua compartida separa les peticions visuals per defecte un mínim de 4100 ms (aprox. 14/minut) per deixar marge respecte del límit de 15 RPM. Es pot ajustar amb `GEMINI_VISION_MIN_INTERVAL_MS`.

Per controlar el consum de fitxes d’imatge, cada comparació de testimonis selecciona com a màxim tres imatges de la peça avaluada i cinc de l’anunci, repartides uniformement per incloure les primeres i darreres vistes. La resposta conserva el nombre total i indica si s’ha analitzat una mostra. La mostra coherent pot donar una revisió concloent, però la interfície n’indica explícitament l’abast; les imatges no seleccionades no s’han verificat.

Les peticions sense imatges seleccionables, les imatges seleccionades que no es poden carregar, les respostes JSON incompletes i els errors de tots els models continuen sense confirmar coincidència. En aquests casos el testimoni resta pendent o no concloent i no s’admet al càlcul.
