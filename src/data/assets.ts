import goaBeachVilla from "../assets/images/goa_beach_villa_1798179168134.jpg";
import manaliMountainCabin from "../assets/images/manali_mountain_cabin_1798179168174.jpg";
import jaipurHeritageHaveli from "../assets/images/jaipur_heritage_haveli_1798179168958.jpg";
import udaipurLakesideSuite from "../assets/images/udaipur_lakeside_suite_1798179169869.jpg";
import coorgCoffeeEstate from "../assets/images/coorg_coffee_estate_1798179168529.jpg";
import indiaCoastalScooter from "../assets/images/india_coastal_scooter_1798179169922.jpg";

export const HOPSTAY_MEDIA = {
  goaVilla: goaBeachVilla,
  manaliCabin: manaliMountainCabin,
  jaipurHaveli: jaipurHeritageHaveli,
  udaipurSuite: udaipurLakesideSuite,
  coorgEstate: coorgCoffeeEstate,
  coastalScooter: indiaCoastalScooter,
} as const;

export const FALLBACK_HERO_SLIDES = [
  { image: goaBeachVilla, label: "Assagao, North Goa" },
  { image: udaipurLakesideSuite, label: "Lake Pichola, Udaipur" },
  { image: manaliMountainCabin, label: "Old Manali, Himachal" },
  { image: jaipurHeritageHaveli, label: "C-Scheme, Jaipur" },
  { image: coorgCoffeeEstate, label: "Madikeri, Coorg" },
];
