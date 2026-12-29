const projectId = process.env.FIREBASE_PROJECT_ID ?? 'demo-tellthebarber';
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST ?? 'localhost:9099';
const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST ?? 'localhost:8082';
const apiKey = process.env.FIREBASE_API_KEY ?? 'demo-api-key';

const customerEmail = process.env.SEED_CUSTOMER_EMAIL ?? 'customer@tellthebarber.local';
const customerPassword = process.env.SEED_CUSTOMER_PASSWORD ?? 'customer1234';

const now = new Date().toISOString();

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function todayKey() {
  return toDateKey(new Date());
}

function addDaysKey(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

const str = (value) => ({ stringValue: value });
const bool = (value) => ({ booleanValue: value });
const num = (value) => ({ doubleValue: value });
const int = (value) => ({ integerValue: String(value) });
const map = (fields) => ({ mapValue: { fields } });
const arr = (values) => ({ arrayValue: values.length > 0 ? { values } : {} });

async function authRequest(endpoint, body) {
  const response = await fetch(
    `http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:${endpoint}?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  );
  const payload = await response.json().catch(() => ({}));
  return { response, payload };
}

async function ensureUser(email, password, displayName) {
  let { response, payload } = await authRequest('signUp', {
    email,
    password,
    returnSecureToken: true,
  });

  if (!response.ok && payload?.error?.message === 'EMAIL_EXISTS') {
    ({ response, payload } = await authRequest('signInWithPassword', {
      email,
      password,
      returnSecureToken: true,
    }));
  }

  if (!response.ok || !payload.localId) {
    const message = payload?.error?.message ?? response.statusText;
    throw new Error(`Unable to create ${email}: ${message}`);
  }

  if (payload.idToken) {
    await authRequest('update', {
      idToken: payload.idToken,
      displayName,
      returnSecureToken: true,
    });
  }

  return payload.localId;
}

async function writeDocument(collection, documentId, fields) {
  const response = await fetch(
    `http://${firestoreHost}/v1/projects/${projectId}/databases/(default)/documents/${collection}/${encodeURIComponent(documentId)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: 'Bearer owner',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields }),
    },
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Unable to write ${collection}/${documentId}: ${response.status} ${message}`);
  }
}

function userDocument(uid, email, displayName, role) {
  return {
    uid: str(uid),
    email: str(email),
    displayName: str(displayName),
    phoneNumber: str(''),
    role: str(role),
    createdAt: str(now),
  };
}

const openDay = map({
  isWorking: bool(true),
  openTime: str('09:00'),
  closeTime: str('18:00'),
  breaks: arr([]),
});

const closedDay = map({
  isWorking: bool(false),
  openTime: str('09:00'),
  closeTime: str('18:00'),
  breaks: arr([]),
});

const workingHours = {
  schedule: map({
    monday: openDay,
    tuesday: openDay,
    wednesday: openDay,
    thursday: openDay,
    friday: openDay,
    saturday: openDay,
    sunday: closedDay,
  }),
  slotIntervalMinutes: int(30),
  bufferMinutes: int(10),
  bookingWindowDays: int(14),
  updatedAt: str(now),
};

function serviceDocument(name, description, price, durationMinutes) {
  return {
    name: str(name),
    description: str(description),
    price: num(price),
    durationMinutes: int(durationMinutes),
    isActive: bool(true),
    createdAt: str(now),
    updatedAt: str(now),
  };
}

function bookedService(name, price, durationMinutes) {
  return map({
    serviceId: str(name.toLowerCase().replace(/\s+/g, '-')),
    name: str(name),
    price: num(price),
    durationMinutes: int(durationMinutes),
  });
}

function appointmentDocument(customerId, startTime, endTime, status, services, totalPrice, totalDurationMinutes) {
  return {
    customerId: str(customerId),
    customerName: str('Sample Customer'),
    customerPhoneNumber: str('+962790000000'),
    date: str(todayKey()),
    startTime: str(startTime),
    endTime: str(endTime),
    services: arr(services),
    totalPrice: num(totalPrice),
    totalDurationMinutes: int(totalDurationMinutes),
    status: str(status),
    notes: str('Seeded demo appointment'),
    createdAt: str(now),
    updatedAt: str(now),
  };
}

async function main() {
  console.log(`Seeding Firebase emulators for project "${projectId}"...`);
  console.log(`Auth emulator: ${authHost}`);
  console.log(`Firestore emulator: ${firestoreHost}`);

  const customerId = await ensureUser(customerEmail, customerPassword, 'Sample Customer');

  await writeDocument(
    'users',
    customerId,
    userDocument(customerId, customerEmail, 'Sample Customer', 'customer'),
  );

  await writeDocument(
    'services',
    'haircut',
    serviceDocument('Haircut', 'Classic haircut with wash and styling.', 10, 30),
  );
  await writeDocument(
    'services',
    'beard-trim',
    serviceDocument('Beard Trim', 'Beard shape-up and trim.', 5, 15),
  );
  await writeDocument(
    'services',
    'hair-wash',
    serviceDocument('Hair Wash', 'Wash and blow dry.', 4, 15),
  );

  await writeDocument('workingHours', 'main', workingHours);

  await writeDocument('closedDays', addDaysKey(21), {
    date: str(addDaysKey(21)),
    reason: str('Seeded day off'),
    createdAt: str(now),
  });

  await writeDocument(
    'appointments',
    'seed-pending-appointment',
    appointmentDocument(
      customerId,
      '10:00',
      '10:30',
      'pending',
      [bookedService('Haircut', 10, 30)],
      10,
      30,
    ),
  );

  await writeDocument(
    'appointments',
    'seed-confirmed-appointment',
    appointmentDocument(
      customerId,
      '14:00',
      '14:30',
      'confirmed',
      [bookedService('Haircut', 10, 30), bookedService('Beard Trim', 5, 15)],
      15,
      45,
    ),
  );

  console.log('Seed complete.');
  console.log('Owner console: open the app directly; no sign-in required.');
  console.log(`Customer login: ${customerEmail} / ${customerPassword}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
