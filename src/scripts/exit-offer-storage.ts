const exitOfferStorageKey = 'natal-colorido:exit-offer-drawings';
const exitOfferStorageValue = 'seen';

export function hasSeenExitOffer(): boolean {
  try {
    return localStorage.getItem(exitOfferStorageKey) === exitOfferStorageValue;
  } catch {
    return false;
  }
}

export function saveExitOfferSeen(): boolean {
  try {
    localStorage.setItem(exitOfferStorageKey, exitOfferStorageValue);
    return true;
  } catch {
    return false;
  }
}
