import { createRandom, pickRandom } from 'shared/lib';

const SEED = 404;
const ROWS_COUNT = 50_000;
const HEADER = 'Customer;E-mail;Order total, EUR;Last order';

const FIRST_NAMES = [
  'Laura',
  'Mateo',
  'Aino',
  'Jonas',
  'Priya',
  'Chloé',
  'Samir',
  'Greta',
  'Tomás',
  'Ivana',
];

const LAST_NAMES = [
  'Bennett',
  'Okafor',
  'Virtanen',
  'Lindqvist',
  'Moreau',
  'Castillo',
  'Haddad',
  'Novak',
  'Fischer',
  'Tanabe',
];

const pad = (value: number) => String(value).padStart(2, '0');

const formatAmount = (cents: number, style: number) => {
  const whole = String(Math.floor(cents / 100));
  const rest = pad(cents % 100);

  if (style < 0.5) return `${whole.replace(/\B(?=(\d{3})+$)/g, ' ')},${rest}`;
  if (style < 0.8) return `€${whole}.${rest}`;

  return whole;
};

const formatDate = (day: number, month: number, style: number) =>
  style < 0.6
    ? `${pad(day)}/${pad(month)}/2026`
    : `2026-${pad(month)}-${pad(day)}`;

const getLogin = (firstName: string, lastName: string) =>
  `${firstName}.${lastName}`
    .normalize('NFD')
    .replace(/[^a-z.]/gi, '')
    .toLowerCase();

export const createSampleFile = () => {
  const random = createRandom(SEED);
  const previousEmails: string[] = [];

  const rows = Array.from({ length: ROWS_COUNT }, (_, index) => {
    const firstName = pickRandom(FIRST_NAMES, random());
    const lastName = pickRandom(LAST_NAMES, random());
    const mistake = random();
    const ownEmail = `${getLogin(firstName, lastName)}${index}@example.com`;
    const email =
      mistake < 0.008 && index > 0
        ? pickRandom(previousEmails, random())
        : ownEmail;
    const amount = formatAmount(Math.floor(random() * 900_000) + 900, random());
    const date = formatDate(
      1 + Math.floor(random() * 28),
      1 + Math.floor(random() * 11),
      random(),
    );

    previousEmails.push(ownEmail);

    return [
      mistake > 0.996 ? '' : `"${lastName}, ${firstName}"`,
      mistake > 0.008 && mistake < 0.014 ? email.replace('@', ' at ') : email,
      mistake > 0.014 && mistake < 0.018 ? 'n/a' : amount,
      mistake > 0.018 && mistake < 0.022 ? '31/02/2026' : date,
    ].join(';');
  });

  return new File([[HEADER, ...rows].join('\r\n')], 'customers-export.csv', {
    type: 'text/csv',
  });
};
