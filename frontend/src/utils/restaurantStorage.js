const DB_NAME = "foodorder_db";
const DB_VERSION = 1;
const STORE_NAME = "app_data";
const RESTAURANTS_KEY = "restaurants";

const openDatabase = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      console.log("IndexedDB upgrade triggered");
      console.log("Database:", db.name);
      console.log("Current version:", db.version);

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: "key",
        });
      }
    };

    request.onsuccess = () => {
      console.log("IndexedDB opened:", request.result.name);
      console.log("Available stores:", [...request.result.objectStoreNames]);
      resolve(request.result);
    };
    request.onerror = () => {
      console.error("IndexedDB open failed:", request.error);
      reject(request.error);
    };
  });
};

// export const saveRestaurantsToStorage = async (restaurants) => {
//   console.log("Saving restaurants:", restaurants);
//   const db = await openDatabase();

//   return new Promise((resolve, reject) => {
//     const transaction = db.transaction(STORE_NAME, "readwrite");

//     transaction.objectStore(STORE_NAME).put({
//       key: RESTAURANTS_KEY,
//       data: restaurants,
//       savedAt: Date.now(),
//     });

//     transaction.oncomplete = () => {
//       db.close();
//       resolve(true);
//     };

//     transaction.onerror = () => {
//       db.close();
//       reject(transaction.error);
//     };

//     transaction.onabort = () => {
//       db.close();
//       reject(transaction.error);
//     };
//   });
// };

export const saveRestaurantsToStorage = async (restaurants) => {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");

    transaction.objectStore(STORE_NAME).put({
      key: RESTAURANTS_KEY,
      data: restaurants,
      savedAt: Date.now(),
    });

    transaction.oncomplete = () => {
      console.log("Restaurants successfully saved to IndexedDB");

      db.close();
      resolve(true);
    };

    transaction.onerror = () => {
      console.error("IndexedDB transaction failed:", transaction.error);

      db.close();
      reject(transaction.error);
    };

    transaction.onabort = () => {
      console.error("IndexedDB transaction aborted:", transaction.error);

      db.close();
      reject(transaction.error);
    };
  });
};

export const getRestaurantsFromStorage = async () => {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(RESTAURANTS_KEY);

    request.onsuccess = () => {
      const result = request.result;

      db.close();

      resolve(result && Array.isArray(result.data) ? result.data : null);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
};

export const saveRestaurantDetailToStorage = async (restaurant) => {
  if (!restaurant?.id) {
    throw new Error("Invalid restaurant data");
  }

  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");

    transaction.objectStore(STORE_NAME).put({
      key: `restaurant_${restaurant.id}`,
      data: restaurant,
      savedAt: Date.now(),
    });

    transaction.oncomplete = () => {
      db.close();
      resolve(true);
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };

    transaction.onabort = () => {
      db.close();
      reject(transaction.error);
    };
  });
};

export const getRestaurantDetailFromStorage = async (restaurantId) => {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const objectStore = transaction.objectStore(STORE_NAME);

    // First, look for the separately cached restaurant detail.
    const detailRequest = objectStore.get(`restaurant_${restaurantId}`);

    detailRequest.onsuccess = () => {
      if (detailRequest.result?.data) {
        db.close();
        resolve(detailRequest.result.data);
        return;
      }

      // Fallback to the restaurant list cached from Home Page.
      const listRequest = objectStore.get(RESTAURANTS_KEY);

      listRequest.onsuccess = () => {
        const restaurants = listRequest.result?.data;

        const restaurant = Array.isArray(restaurants)
          ? restaurants.find((item) => item.id === restaurantId)
          : null;

        db.close();
        resolve(restaurant || null);
      };

      listRequest.onerror = () => {
        db.close();
        reject(listRequest.error);
      };
    };

    detailRequest.onerror = () => {
      db.close();
      reject(detailRequest.error);
    };
  });
};
