/* Снимки на рецептите: изтеглени от Wikimedia Commons, свободни лицензи.
   Файлът е images/recipes/<id>.jpg; тук са автор (a), лиценз (l) и страница на снимката (u). */
var RECIPE_PHOTOS = {
 "bob": {
  "a": "Gillgaramond",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Bean_soup_with_tomatoes_and_red_peppers.jpeg"
 },
 "sarmi-loza": {
  "a": "Dianakc",
  "l": "CC BY-SA 3.0",
  "u": "https://commons.wikimedia.org/wiki/File:Grape_leaves_Sarma_I.JPG"
 },
 "sarmi-zele": {
  "a": "Gurman chef",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:%D0%A1%D0%B0%D1%80%D0%BC%D0%B0_%D1%81%D0%BE_%D0%BB%D0%B8%D1%81%D1%98%D0%B0_%D0%BE%D0%B4_%D0%B7%D0%B5%D0%BB%D0%BA%D0%B0,_Sarma_with_cabbage_leaves.jpg"
 },
 "chushki-bob": {
  "a": "Ivonatk",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%BE%D0%BB%D0%BD%D0%B5%D1%82%D0%B8_%D1%82%D0%B8%D0%BA%D0%B2%D0%B8%D1%86%D0%B0_%D0%B8_%D0%BF%D0%B8%D0%BF%D0%B5%D1%80%D0%BA%D0%B0_%D1%81%D0%BE_%D1%82%D0%B0%D0%B2%D1%87%D0%B5_%D0%B3%D1%80%D0%B0%D0%B2%D1%87%D0%B5.jpg"
 },
 "chushki-oriz": {
  "a": "Wiki leylek",
  "l": "CC BY 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Stuffed_peppers_with_rice_09.09.2026.jpg"
 },
 "tikvenik-post": {
  "a": "Villoe",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Tikvenik_(s%C3%BCt%C5%91t%C3%B6k%C3%B6s_b%C3%A1nica)_k%C3%A9sz%C3%BCl_.jpg"
 },
 "oshav": {
  "a": "Djdeaka",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Kompot_z_suszonych_sliwek.JPG"
 },
 "zhito": {
  "a": "Віщун",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Kutia_in_traditional_ukrainian_bowl_2023.jpg"
 },
 "pita": {
  "a": "EvelinaRibarova",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Bulgarian_Christmas_bread_Pane_di_Natale_Bulgaro_(Koledna_pita)_2010.jpg"
 },
 "banica-post": {
  "a": "BeatriceKitchen",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:%D0%91%D0%B0%D0%BD%D0%B8%D1%87%D0%BA%D0%B8_%D1%81%D0%BE_%D0%BF%D1%80%D0%B0%D0%B7.jpg"
 },
 "tarshiya": {
  "a": "Antonio Cavallo",
  "l": "Public domain",
  "u": "https://commons.wikimedia.org/wiki/File:GiardinieraSpicy.JPG"
 },
 "med-orehi": {
  "a": "cquarles",
  "l": "CC BY-SA 2.0",
  "u": "https://commons.wikimedia.org/wiki/File:20091004_Walnuts.jpg"
 },
 "zele-salata": {
  "a": "Anónimo",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Chucrut.jpg"
 },
 "kyopoolu": {
  "a": "Ikonact",
  "l": "CC BY-SA 3.0",
  "u": "https://commons.wikimedia.org/wiki/File:Kyopoolu_bg.jpg"
 },
 "leshta": {
  "a": "JIP",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Homemade_lentil_stew_with_tuna_and_cucumber.jpg"
 },
 "svinsko-zele": {
  "a": "Biso",
  "l": "CC BY 3.0",
  "u": "https://commons.wikimedia.org/wiki/File:Pork_with_sauerkraut.JPG"
 },
 "sudzhuk": {
  "a": "Rainer Zenz",
  "l": "CC BY-SA 3.0",
  "u": "https://commons.wikimedia.org/wiki/File:Sucuk-1.jpg"
 },
 "kavarma": {
  "a": "Jeroen Kransen, Netherlands",
  "l": "CC BY-SA 2.5",
  "u": "https://commons.wikimedia.org/wiki/File:Kavarma.jpeg"
 },
 "pacha": {
  "a": "Ivonatk",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B0%D1%87%D0%B0.jpg"
 },
 "banica-meso": {
  "a": "Petar Milošević",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Meat_burek_(GAK_bakery,_Belgrade,_Serbia).jpg"
 },
 "tikva": {
  "a": "Taylorderek",
  "l": "CC BY 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Skinned_Roast_Pumpkin_01.jpg"
 },
 "kapama": {
  "a": "JIP",
  "l": "CC BY-SA 3.0",
  "u": "https://commons.wikimedia.org/wiki/File:Kuzu_G%C3%BCve%C3%A7_in_Espoo.jpg"
 },
 "sarmi-meso": {
  "a": "Goran Andjelic",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Serbian_Sarma_(cropped).jpg"
 },
 "kozunak": {
  "a": "Ikonact",
  "l": "CC BY-SA 3.0",
  "u": "https://commons.wikimedia.org/wiki/File:Bg-kozunak-1.jpg"
 },
 "medenki": {
  "a": "Shixart1985",
  "l": "CC BY 2.0",
  "u": "https://commons.wikimedia.org/wiki/File:Colorful_gingerbread_cookies_shaped_like_little_men_are_beautifully_arranged_on_a_white_platter_at_a_festive_celebration.jpg"
 },
 "kurabiiki": {
  "a": "E4024",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:A_couple_of_cevizli_kurabiye.jpg"
 },
 "baklava": {
  "a": "Challiyan",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Baklava_2.jpg"
 },
 "tikvenik-sladko": {
  "a": "Kornjaca",
  "l": "CC BY-SA 4.0",
  "u": "https://commons.wikimedia.org/wiki/File:Bundevara.jpeg"
 }
};
