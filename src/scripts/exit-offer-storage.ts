import { savedText, saveText } from '#scripts/browser-storage';

const EXIT_OFFER_STORAGE_KEY = 'natal-colorido:exit-offer-drawings';
const EXIT_OFFER_STORAGE_VALUE = 'seen';

export function hasSeenExitOffer(): boolean {
  return savedText(EXIT_OFFER_STORAGE_KEY) === EXIT_OFFER_STORAGE_VALUE;
}

export function saveExitOfferSeen(): boolean {
  return saveText(EXIT_OFFER_STORAGE_KEY, EXIT_OFFER_STORAGE_VALUE);
}
