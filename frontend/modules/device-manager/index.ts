import { requireOptionalNativeModule } from 'expo-modules-core';

type AppUsageProps={
  packageName:string;
  name:string;
  iconBase64:string;
  usageMs:number;
  category:"social"|"game"|"other";
}

interface DeviceManagerModule {
  requestUsageAccess(): Promise<void>;
  hasUsageAccess(): boolean;
  getInstalledAppsUsageTime():Promise<AppUsageProps[]>
}

const nativeDeviceManager =
  requireOptionalNativeModule<DeviceManagerModule>('DeviceManager');

const deviceManager = {

  isAvailable: nativeDeviceManager !== null,

  requestUsageAccess: async () => {
    if (!nativeDeviceManager) {
      throw new Error('Device usage access is only available in the Android app.');
    }

    await nativeDeviceManager.requestUsageAccess();
  },

  hasUsageAccess: () => nativeDeviceManager?.hasUsageAccess() ?? false,

  getInstalledAppsUsageTime:async (): Promise<AppUsageProps[]>=>{
    if(!nativeDeviceManager){
      throw new Error('Device usage data is only available in the Android app.')

    }

    const apps = await nativeDeviceManager.getInstalledAppsUsageTime();
    if (!Array.isArray(apps)) {
      throw new Error(
        'DeviceManager did not return an app list. Rebuild and reinstall the Android app.'
      );
    }

    return apps;
  }
};

export default deviceManager;
