import {
  AE, AU, BR, CA, CH, CI, CM, CN, DE, EG, ES, ET, EU, FR, GB, GH,
  IN, JP, KE, KR, MA, NG, PT, RU, RW, SA, SN, TZ, UG, US, ZA,
} from "country-flag-icons/react/3x2";

const FLAGS = {
  AE, AU, BR, CA, CH, CI, CM, CN, DE, EG, ES, ET, EU, FR, GB, GH,
  IN, JP, KE, KR, MA, NG, PT, RU, RW, SA, SN, TZ, UG, US, ZA,
};

type Region = keyof typeof FLAGS;

export { FLAGS, type Region };
