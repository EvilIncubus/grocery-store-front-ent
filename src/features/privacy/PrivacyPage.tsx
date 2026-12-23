import { Anchor, Container, List, Stack, Text, Title } from "@mantine/core";
import { PageHeader } from "@/components/layout/PageHeader";
import { lang, t } from "@/i18n";

/** Who answers for the data. Change it here and the whole page follows. */
const CONTACT = { nameEn: "Vladislav Odai", nameRu: "Владислав Одай", place: "Chisinau, Moldova", placeRu: "Кишинёв, Молдова", email: "vladislav.odai@gmail.com" };

/** Bump the date whenever the text changes. */
const UPDATED = { en: "23 December 2026", ru: "23 декабря 2026 г." };

interface Section {
  title: string;
  text?: string;
  items?: string[];
}

/** Kept in one place per language: this is a document, not interface labels. Must match functions/_middleware.ts. */
const EN: Section[] = [
  {
    title: "When you visit the website",
    text: "For each page you open, the server saves your IP address, approximate location (country, region and city), network provider, browser, language, the page address and the page you came from. We use this to see how the shop is used and to spot bots and abuse.",
    items: [
      "Legal basis: our legitimate interest in running and protecting the site.",
      "We keep these records for 30 days. Older ones are deleted the next time someone visits.",
      "You can object to this at any time: write to us.",
    ],
  },
  {
    title: "When you create an account or order",
    text: "We store your name, email, phone, password (only as a hash), addresses, basket, favourites, orders and reviews. We need them to log you in, show your orders and send emails about them. Your name appears next to reviews you write.",
    items: [
      "Legal basis: providing the service you asked for.",
      "We keep the data until you ask us to delete your account.",
      "This is a demo shop: nothing is delivered and payments are simulated, so please use a made-up address and never enter real card details.",
    ],
  },
  {
    title: "What is stored in your browser",
    text: "The site keeps your login, language, light or dark theme, and the fact that you have seen the privacy message. These are needed for the site to work the way you set it. There are no advertising or tracking cookies.",
  },
  {
    title: "Who else handles the data",
    text: "The people who run the shop, and the companies that host it. We do not sell data or use it for advertising.",
    items: [
      "Cloudflare: the website and visit records.",
      "Render: the application server, in Frankfurt.",
      "Neon: the database.",
      "Brevo: sending emails.",
      "Some of these companies are based in the USA and may process data outside the EU under the safeguards in their data processing terms.",
    ],
  },
  {
    title: "Your rights",
    text: "You can ask for a copy of your data, have it corrected or deleted, restrict or object to its use, or receive it in a portable format. Write to us and we will reply within one month. You can also complain to the data protection authority in your country.",
  },
];

const RU: Section[] = [
  {
    title: "Когда вы заходите на сайт",
    text: "При открытии каждой страницы сервер сохраняет ваш IP-адрес, примерное местоположение (страна, регион и город), интернет-провайдера, браузер, язык, адрес страницы и страницу, с которой вы пришли. Это нужно, чтобы понимать, как пользуются магазином, и замечать ботов и злоупотребления.",
    items: [
      "Правовое основание: наш законный интерес в работе и защите сайта.",
      "Записи хранятся 30 дней. Более старые удаляются при следующем посещении сайта.",
      "Вы можете в любой момент возразить против этого: напишите нам.",
    ],
  },
  {
    title: "Когда вы создаёте аккаунт или заказ",
    text: "Мы храним ваше имя, почту, телефон, пароль (только в виде хеша), адреса, корзину, избранное, заказы и отзывы. Они нужны для входа, показа заказов и писем о них. Рядом с вашими отзывами видно ваше имя.",
    items: [
      "Правовое основание: предоставление услуги, которую вы запросили.",
      "Данные хранятся, пока вы не попросите удалить аккаунт.",
      "Это демо-магазин: ничего не доставляется, а оплата имитируется. Указывайте вымышленный адрес и никогда не вводите данные настоящей карты.",
    ],
  },
  {
    title: "Что хранится в вашем браузере",
    text: "Сайт запоминает вход, язык, светлую или тёмную тему и то, что вы видели сообщение о данных. Без этого он не сможет работать так, как вы настроили. Рекламных и отслеживающих cookie нет.",
  },
  {
    title: "Кто ещё обрабатывает данные",
    text: "Те, кто ведёт магазин, и компании, на серверах которых он работает. Мы не продаём данные и не используем их для рекламы.",
    items: [
      "Cloudflare: сайт и записи о посещениях.",
      "Render: сервер приложения, Франкфурт.",
      "Neon: база данных.",
      "Brevo: отправка писем.",
      "Некоторые из этих компаний находятся в США и могут обрабатывать данные за пределами ЕС с гарантиями, описанными в их условиях обработки данных.",
    ],
  },
  {
    title: "Ваши права",
    text: "Вы можете запросить копию своих данных, исправить или удалить их, ограничить их использование или возразить против него, а также получить их в переносимом формате. Напишите нам, и мы ответим в течение месяца. Вы также можете пожаловаться в орган по защите данных в вашей стране.",
  },
];

export function PrivacyPage() {
  const ru = lang === "ru";
  const sections = ru ? RU : EN;
  return (
    <Container size="sm" py={48}>
      <PageHeader
        eyebrow={t("Privacy")}
        title={t("How we use your data")}
        subtitle={ru ? `Обновлено ${UPDATED.ru}` : `Updated ${UPDATED.en}`}
      />
      <Stack gap={36}>
        <Text>
          {ru
            ? `Groceries Story — учебный демо-магазин. За ваши данные отвечает ${CONTACT.nameRu}, ${CONTACT.placeRu}. Почта: `
            : `Groceries Story is a demo shop. ${CONTACT.nameEn}, ${CONTACT.place}, is responsible for your data. Email: `}
          <Anchor href={`mailto:${CONTACT.email}`}>{CONTACT.email}</Anchor>
        </Text>
        {sections.map((s) => (
          <section key={s.title}>
            <Title order={2} fz={24} mb="xs">
              {s.title}
            </Title>
            {s.text && <Text>{s.text}</Text>}
            {s.items && (
              <List mt="sm" spacing={6}>
                {s.items.map((item) => (
                  <List.Item key={item}>{item}</List.Item>
                ))}
              </List>
            )}
          </section>
        ))}
      </Stack>
    </Container>
  );
}
