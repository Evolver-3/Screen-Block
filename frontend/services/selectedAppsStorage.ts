import AsyncStorage from '@react-native-async-storage/async-storage';

const SELECTED_APPS_STORAGE_KEY = 'screenblock:selected-apps';

/** Load the selected apps by their Android package names. */
export async function loadSelectedAppPackageNames(): Promise<Set<string>> {

  //check the storage with the key
  const storedValue = await AsyncStorage.getItem(SELECTED_APPS_STORAGE_KEY);

  //return empty set if storage not available
  if (!storedValue) {
    return new Set();
  }

  //error handling with try-catch block
  try {

    // get the parsed data
    const parsed: unknown = JSON.parse(storedValue);

    //if not a array, return empty set
    if (!Array.isArray(parsed)) {
      return new Set();
    }

    //otherwise filter the data and store it in a set.
    return new Set(parsed.filter((value): value is string => typeof value === 'string'));

  } catch {
    //return empty set for error handling
    return new Set();
  }
}

/** Save selected Android package names with the key */
export async function saveSelectedAppPackageNames(packageNames: ReadonlySet<string>): Promise<void> {
  await AsyncStorage.setItem(
    SELECTED_APPS_STORAGE_KEY,
    JSON.stringify(Array.from(packageNames)),
  );
}
