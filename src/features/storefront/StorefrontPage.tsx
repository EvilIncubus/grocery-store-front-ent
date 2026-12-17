import { installed } from "@/features/getapp/GetAppPage";
import { t, plural, tr } from "@/i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  CloseButton,
  Container,
  Grid,
  Group,
  Indicator,
  NumberInput,
  Pagination,
  Popover,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import {
  IconAdjustmentsHorizontal,
  IconArrowDown,
  IconDeviceMobile,
  IconArrowRight,
  IconFlame,
  IconLeaf,
  IconSearch,
  IconSparkles,
} from "@tabler/icons-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import type { CategoryTree, ProductFilters, ProductSort } from "@/types";
import { useCategoryTree, useDeals, useProducts, useVendors } from "@/api/catalog";
import { useAddToCart } from "@/features/cart/useAddToCart";
import { ProductCard } from "./ProductCard";
import { aisleLook } from "./aisles";
import classes from "./Storefront.module.css";

import strawberries from "@/assets/art/strawberries.svg";
import avocado from "@/assets/art/avocado.svg";
import croissant from "@/assets/art/croissant.svg";
import milk from "@/assets/art/milk-whole.svg";
import pineapple from "@/assets/art/pineapple.svg";
import cheddar from "@/assets/art/cheddar.svg";
import broccoli from "@/assets/art/broccoli.svg";
import lemonade from "@/assets/art/lemonade.svg";
import peaches from "@/assets/art/peaches.svg";
import sourdough from "@/assets/art/sourdough.svg";
import coffee from "@/assets/art/coffee.svg";
import donut from "@/assets/art/donut.svg";

const PAGE_SIZE = 12;

const SORTS: { value: string; label: string }[] = [
  { value: "", label: t("Featured") },
  { value: "price-asc", label: t("Price: low to high") },
  { value: "price-desc", label: t("Price: high to low") },
  { value: "name", label: t("Name: A to Z") },
  { value: "newest", label: t("Newest first") },
];

const num = (v: string | null) => (v === null || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v));

/** Catalog filters live in the URL (?q=&category=&type=&vendor=&min=&max=&sort=&page=) so they can be shared. */
function useCatalogParams() {
  const [params, setParams] = useSearchParams();
  const filters: ProductFilters = {
    q: params.get("q") || undefined,
    sort: (params.get("sort") as ProductSort) || undefined,
    categoryId: num(params.get("category")),
    productTypeId: num(params.get("type")),
    vendorId: num(params.get("vendor")),
    minPrice: num(params.get("min")),
    maxPrice: num(params.get("max")),
  };
  const page = Math.max(0, (num(params.get("page")) ?? 1) - 1);

  const update = (patch: Partial<ProductFilters>, nextPage = 0) => {
    const f = { ...filters, ...patch };
    const next = new URLSearchParams();
    if (f.q) next.set("q", f.q);
    if (f.categoryId !== undefined) next.set("category", String(f.categoryId));
    if (f.productTypeId !== undefined) next.set("type", String(f.productTypeId));
    if (f.vendorId !== undefined) next.set("vendor", String(f.vendorId));
    if (f.minPrice !== undefined) next.set("min", String(f.minPrice));
    if (f.maxPrice !== undefined) next.set("max", String(f.maxPrice));
    if (f.sort) next.set("sort", f.sort);
    if (nextPage > 0) next.set("page", String(nextPage + 1));
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return { filters, page, update, setPage: (p: number) => update({}, p), clear: () => setParams(new URLSearchParams(), { replace: true }) };
}

function Hero({ onShop }: { onShop: () => void }) {
  const { data: all } = useProducts({}, 0, 1);
  const { data: tree } = useCategoryTree();
  const { data: vendors } = useVendors();

  const cols = [
    [{ src: strawberries, r: "-4deg", d: "0s" }, { src: milk, r: "3deg", d: "-3s" }],
    [{ src: croissant, r: "2deg", d: "-1.5s" }, { src: avocado, r: "-3deg", d: "-4s" }, { src: lemonade, r: "4deg", d: "-2s" }],
    [{ src: pineapple, r: "5deg", d: "-5s" }, { src: cheddar, r: "-2deg", d: "-1s" }, { src: broccoli, r: "3deg", d: "-3.5s" }],
  ];

  return (
    <section className={classes.hero}>
      <Container size="xl">
        <div className={classes.heroCard}>
          <Grid align="center" gap={40}>
            <Grid.Col span={{ base: 12, md: 6 }} className={classes.heroCopy}>
              <Stack gap={28} className="rise">
                <span className={classes.pill}>
                  <span className={classes.pillDot}>
                    <IconLeaf size={13} stroke={2.4} />
                  </span>
                  {t("Fresh from")}{" "}{vendors?.length ?? t("our")}{" "}{t("local producers")}
                </span>
                <Title order={1} className={classes.heroTitle}>
                  {t("Good food,")}{" "}<em>{t("gathered")}</em>{" "}{t("daily.")}
                </Title>
                <Text fz={{ base: 16, md: 18 }} c="#cfe0d5" maw={460} lh={1.65}>
                  {t("Morning-baked bread, orchard fruit and the pantry staples you reach for every week. Fill a basket in a minute, check out in two clicks.")}
                </Text>
                <Group gap="sm">
                  <Button size="lg" color="tangerine" rightSection={<IconArrowDown size={18} />} onClick={onShop}>
                    {t("Start shopping")}
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    color="gray.0"
                    style={{ borderColor: "rgba(255,255,255,0.3)", color: "#fff" }}
                    onClick={() => document.getElementById("aisles")?.scrollIntoView({ behavior: "smooth" })}
                  >
                    {t("Browse aisles")}
                  </Button>
                </Group>
                {!installed() && (
                  <Button
                    component={Link}
                    to="/app"
                    variant="white"
                    color="dark"
                    radius="xl"
                    w="fit-content"
                    leftSection={<IconDeviceMobile size={18} />}
                    data-testid="hero-get-app"
                  >
                    {t("Get the app")} · Android & iPhone
                  </Button>
                )}
                <Group gap={40} mt={8}>
                  {[
                    { value: all?.totalElements, label: t("Products") },
                    { value: tree?.length, label: t("Aisles") },
                    { value: vendors?.length, label: t("Producers") },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className={classes.stat}>{s.value ?? "–"}</div>
                      <div className={classes.statLabel}>{s.label}</div>
                    </div>
                  ))}
                </Group>
              </Stack>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }} visibleFrom="sm">
              <div style={{ position: "relative" }}>
                <div className={classes.mosaic} aria-hidden="true">
                  {cols.map((col, i) => (
                    <div key={i} className={classes.mosaicCol}>
                      {col.map((t) => (
                        <div
                          key={t.src}
                          className={classes.tile}
                          style={{ ["--r" as string]: t.r, animationDelay: t.d }}
                        >
                          <img src={t.src} alt="" />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <div className={classes.ticket}>
                  <img src={sourdough} alt="" />
                  <div>
                    <Text fz={11} fw={700} tt="uppercase" c="tangerine.7" style={{ letterSpacing: "0.1em" }}>
                      {t("Out of the oven")}
                    </Text>
                    <Text fw={650} fz={15}>
                      {t("Sourdough, still warm")}
                    </Text>
                  </div>
                </div>
              </div>
            </Grid.Col>
          </Grid>
        </div>
      </Container>
    </section>
  );
}

function Aisles({ tree, active, onPick }: { tree: CategoryTree[]; active?: number; onPick: (id?: number) => void }) {
  return (
    <section id="aisles" style={{ scrollMarginTop: 90 }}>
      <Container size="xl" pt={72}>
        <Group justify="space-between" align="flex-end" mb={28}>
          <div>
            <span className="eyebrow">
              <IconSparkles size={14} />{" "}{t("Shop by aisle")}
            </span>
            <Title order={2} mt={6}>
              {t("Wander the")}{" "}<em>{t("aisles")}</em>
            </Title>
          </div>
          <Text c="dimmed" maw={360} visibleFrom="sm">
            {t("Nine aisles, one basket. Pick one to jump straight to its shelves.")}
          </Text>
        </Group>
        <div className={classes.aisles}>
          {tree.map((c, i) => {
            const look = aisleLook(c.name, c.description);
            const isActive = active === c.id;
            return (
              <button
                key={c.id}
                type="button"
                className={`${classes.aisle} ${isActive ? classes.aisleActive : ""} rise`}
                style={{ animationDelay: `${i * 40}ms` }}
                onClick={() => onPick(isActive ? undefined : c.id)}
                aria-pressed={isActive}
              >
                <span className={classes.aisleArt} style={{ background: look.tint }}>
                  <img src={look.art} alt="" />
                </span>
                <span className={classes.aisleName}>{tr(c.name)}</span>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/** A shelf of stock close to its use-by date, selling cheaper so it goes to a kitchen and not the bin. */
function RescueDeals() {
  const { data } = useDeals();
  const { add, isPending, pendingProductId, lastAddedId } = useAddToCart();
  const deals = (data ?? []).filter((p) => p.availableQuantity > 0);
  if (deals.length === 0) return null;
  return (
    <Container size="xl" pt={56}>
      <div className={classes.rescue}>
        <Group justify="space-between" align="flex-end" mb="lg" wrap="wrap" gap="sm">
          <div>
            <Group gap={8}>
              <IconFlame size={18} color="var(--mantine-color-tangerine-6)" />
              <span className="eyebrow">{t("Rescue deals")}</span>
            </Group>
            <Title order={2} mt={6}>
              {t("Good food,")}{" "}<em>{t("best eaten soon")}</em>
            </Title>
            <Text c="dimmed" fz="sm" mt={6} maw={560}>
              {t("These are close to their use-by date, so they are 30% off, or half price on the last day. Perfectly good, and they don't end up in the bin.")}
            </Text>
          </div>
          <Badge size="lg" variant="light" color="tangerine" leftSection={<IconLeaf size={14} />}>
            {deals.length} {plural(deals.length, "deal", "deals")}{" "}{t("today")}
          </Badge>
        </Group>
        <div className={classes.rescueRow}>
          {deals.map((p) => (
            <div key={p.id} className={classes.rescueItem}>
              <ProductCard
                product={p}
                testId="deal-card"
                onAdd={(prod) => add(prod)}
                adding={isPending && pendingProductId === p.id}
                added={lastAddedId === p.id}
              />
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}

function Promos({ tree, onPick }: { tree: CategoryTree[]; onPick: (id: number) => void }) {
  const find = (name: string) => tree.find((c) => c.name.toLowerCase() === name)?.id;
  const promos = [
    {
      id: find("bakery"),
      bg: "var(--promo-bakery)",
      eyebrow: t("Bakery"),
      title: t("Baked at dawn, on your table by noon"),
      text: t("Croissants, sourdough and cinnamon rolls from Morning Bakery."),
      art: [croissant, donut],
      cta: t("Shop the bakery"),
    },
    {
      id: find("produce"),
      bg: "var(--promo-produce)",
      eyebrow: t("In season"),
      title: t("Fruit at its juiciest"),
      text: t("Peaches, berries and golden pineapple, picked ripe."),
      art: [peaches, strawberries],
      cta: t("Shop fruit & veg"),
    },
    {
      id: find("beverages"),
      bg: "var(--promo-drinks)",
      eyebrow: t("Morning ritual"),
      title: t("Your coffee, freshly roasted"),
      text: t("Medium roast from Bean & Leaf, plus teas and juices."),
      art: [coffee, lemonade],
      cta: t("Shop drinks"),
    },
  ].filter((p) => p.id !== undefined);

  if (promos.length === 0) return null;
  return (
    <Container size="xl" pt={56}>
      <SimpleGrid cols={{ base: 1, md: promos.length }} spacing="lg">
        {promos.map((p) => (
          <div key={p.eyebrow} className={classes.promo} style={{ background: p.bg }}>
            <Group justify="space-between" align="flex-start" wrap="nowrap">
              <span className="eyebrow">{p.eyebrow}</span>
              <div className={classes.promoArt} aria-hidden="true">
                <img src={p.art[0]} alt="" />
                <img src={p.art[1]} alt="" />
              </div>
            </Group>
            <Stack gap={8} mt="md">
              <Title order={3} fz={26}>
                {tr(p.title)}
              </Title>
              <Text fz="sm" c="dimmed" maw={340}>
                {p.text}
              </Text>
            </Stack>
            <Box mt="lg">
              <Button color="ink" rightSection={<IconArrowRight size={16} />} onClick={() => onPick(p.id!)}>
                {p.cta}
              </Button>
            </Box>
          </div>
        ))}
      </SimpleGrid>
    </Container>
  );
}

function ProductSkeleton() {
  return (
    <Box p={10} className="surface" style={{ borderRadius: 26 }}>
      <Skeleton radius={18} style={{ aspectRatio: "1 / 1" }} />
      <Skeleton h={10} w="40%" mt={16} />
      <Skeleton h={14} w="80%" mt={10} />
      <Group justify="space-between" mt={22}>
        <Skeleton h={22} w={70} />
        <Skeleton h={34} w={74} radius="xl" />
      </Group>
    </Box>
  );
}

/** Free hosting sleeps when idle; tell people why the first load is slow instead of showing an endless spinner. */
function useSlow(loading: boolean, ms = 5000) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!loading) {
      setSlow(false);
      return;
    }
    const t = setTimeout(() => setSlow(true), ms);
    return () => clearTimeout(t);
  }, [loading, ms]);
  return slow;
}

export function StorefrontPage() {
  const { filters, page, update, setPage, clear } = useCatalogParams();
  const { data: tree } = useCategoryTree();
  const { data: vendors } = useVendors();
  const catalogRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  // Inverted price range is never sent; backend would 400 and the grid would error.
  const priceInvalid =
    filters.minPrice !== undefined && filters.maxPrice !== undefined && filters.minPrice > filters.maxPrice;
  const queryFilters = priceInvalid ? { ...filters, minPrice: undefined, maxPrice: undefined } : filters;

  const { data, isLoading, isError, isFetching } = useProducts(queryFilters, page, PAGE_SIZE);
  const slow = useSlow(isLoading);
  const { add, isPending, pendingProductId, lastAddedId } = useAddToCart();

  // local search box, debounced into the URL
  const [search, setSearch] = useState(filters.q ?? "");
  const [debounced] = useDebouncedValue(search, 350);
  useEffect(() => {
    setSearch(filters.q ?? "");
  }, [filters.q]);
  useEffect(() => {
    if ((debounced.trim() || undefined) !== filters.q) update({ q: debounced.trim() || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const scrollToCatalog = () => catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  // header search and footer links ask to land on the results
  useEffect(() => {
    if ((location.state as { scrollToCatalog?: boolean } | null)?.scrollToCatalog) {
      setTimeout(scrollToCatalog, 50);
    }
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickCategory = (id?: number) => {
    update({ categoryId: id, productTypeId: undefined });
    scrollToCatalog();
  };

  const category = tree?.find((c) => c.id === filters.categoryId);
  const typeOptions = useMemo(() => {
    const source = category ? category.productTypes : (tree ?? []).flatMap((c) => c.productTypes);
    return source.map((t) => ({ value: String(t.id), label: tr(t.name) }));
  }, [tree, category]);
  const vendorOptions = (vendors ?? []).map((v) => ({ value: String(v.id), label: tr(v.name) }));
  const typeName = typeOptions.find((t) => t.value === String(filters.productTypeId))?.label;
  const vendorName = vendorOptions.find((v) => v.value === String(filters.vendorId))?.label;

  const extraFilters =
    (filters.productTypeId !== undefined ? 1 : 0) +
    (filters.vendorId !== undefined ? 1 : 0) +
    (filters.minPrice !== undefined || filters.maxPrice !== undefined ? 1 : 0);
  const anyFilter = Object.values(filters).some((v) => v !== undefined);

  const from = data ? data.page * data.size + 1 : 0;
  const to = data ? from + data.content.length - 1 : 0;

  return (
    <>
      <Hero onShop={scrollToCatalog} />
      {tree && tree.length > 0 && <Aisles tree={tree} active={filters.categoryId} onPick={pickCategory} />}
      <RescueDeals />
      {tree && <Promos tree={tree} onPick={pickCategory} />}

      <Container size="xl" pt={72} id="catalog">
        <div ref={catalogRef} style={{ scrollMarginTop: 72 }} />
        <Group justify="space-between" align="flex-end" mb="md">
          <div>
            <span className="eyebrow">{t("The market")}</span>
            <Title order={2} mt={6}>
              {filters.q ? (
                <>
                  {t("Results for")}{" "}<em>“{filters.q}”</em>
                </>
              ) : category ? (
                category.name
              ) : (
                <>
                  {t("Everything")}{" "}<em>{t("in store")}</em>
                </>
              )}
            </Title>
          </div>
          {data && (
            <Text c="dimmed" fz="sm">
              {data.totalElements} {plural(data.totalElements, "product", "products")}
            </Text>
          )}
        </Group>

        <div className={classes.toolbar}>
          <div className={classes.toolbarRow}>
            <TextInput
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              placeholder={t("Search the shelves")}
              aria-label={t("Search the catalog")}
              leftSection={<IconSearch size={17} />}
              rightSection={search ? <CloseButton size="sm" aria-label={t("Clear search")} onClick={() => setSearch("")} /> : null}
              radius="xl"
              className={classes.toolbarSearch}
            />
            <div className={classes.chips}>
              <button
                type="button"
                className={`${classes.chip} ${filters.categoryId === undefined ? classes.chipActive : ""}`}
                onClick={() => update({ categoryId: undefined, productTypeId: undefined })}
              >
                {t("All")}
              </button>
              {(tree ?? []).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`${classes.chip} ${filters.categoryId === c.id ? classes.chipActive : ""}`}
                  onClick={() => update({ categoryId: c.id, productTypeId: undefined })}
                >
                  {tr(c.name)}
                </button>
              ))}
            </div>
            <Select
              data={SORTS}
              value={filters.sort ?? ""}
              onChange={(v) => update({ sort: (v || undefined) as ProductSort | undefined })}
              allowDeselect={false}
              aria-label={t("Sort products")}
              radius="xl"
              w={200}
              visibleFrom="md"
              style={{ flex: "none" }}
              comboboxProps={{ radius: "lg", shadow: "lg" }}
            />
            <Popover width={300} position="bottom-end" shadow="lg" radius="lg">
              <Popover.Target>
                <Indicator label={extraFilters} size={18} disabled={extraFilters === 0} color="tangerine" offset={4}>
                  <Button variant="default" leftSection={<IconAdjustmentsHorizontal size={17} />} style={{ flex: "none" }}>
                    {t("Filters")}
                  </Button>
                </Indicator>
              </Popover.Target>
              <Popover.Dropdown p="lg">
                <Stack gap="md">
                  <Select
                    hiddenFrom="md"
                    label={t("Sort by")}
                    data={SORTS}
                    value={filters.sort ?? ""}
                    allowDeselect={false}
                    onChange={(v) => update({ sort: (v || undefined) as ProductSort | undefined })}
                    comboboxProps={{ withinPortal: false }}
                  />
                  <Select
                    label={t("Product type")}
                    placeholder={t("Any type")}
                    data={typeOptions}
                    value={filters.productTypeId !== undefined ? String(filters.productTypeId) : null}
                    onChange={(v) => update({ productTypeId: num(v) })}
                    clearable
                    searchable
                    comboboxProps={{ withinPortal: false }}
                  />
                  <Select
                    label={t("Producer")}
                    placeholder={t("Any producer")}
                    data={vendorOptions}
                    value={filters.vendorId !== undefined ? String(filters.vendorId) : null}
                    onChange={(v) => update({ vendorId: num(v) })}
                    clearable
                    searchable
                    comboboxProps={{ withinPortal: false }}
                  />
                  <Group grow gap="xs">
                    <NumberInput
                      label={t("Min price")}
                      placeholder="0"
                      min={0}
                      prefix="$"
                      value={filters.minPrice ?? ""}
                      error={priceInvalid}
                      onChange={(v) => update({ minPrice: v === "" ? undefined : Number(v) })}
                    />
                    <NumberInput
                      label={t("Max price")}
                      placeholder={t("Any")}
                      min={0}
                      prefix="$"
                      value={filters.maxPrice ?? ""}
                      error={priceInvalid ? t("Max < min") : undefined}
                      onChange={(v) => update({ maxPrice: v === "" ? undefined : Number(v) })}
                    />
                  </Group>
                  <Button
                    variant="subtle"
                    color="gray"
                    disabled={extraFilters === 0}
                    onClick={() => update({ productTypeId: undefined, vendorId: undefined, minPrice: undefined, maxPrice: undefined })}
                  >
                    {t("Reset these filters")}
                  </Button>
                </Stack>
              </Popover.Dropdown>
            </Popover>
          </div>

          {(typeName || vendorName || filters.minPrice !== undefined || filters.maxPrice !== undefined) && (
            <Group gap={8} mt={10}>
              {typeName && (
                <Badge variant="light" size="lg" rightSection={<CloseButton size="xs" aria-label={t("Remove type filter")} onClick={() => update({ productTypeId: undefined })} />}>
                  {tr(typeName)}
                </Badge>
              )}
              {vendorName && (
                <Badge variant="light" size="lg" rightSection={<CloseButton size="xs" aria-label={t("Remove producer filter")} onClick={() => update({ vendorId: undefined })} />}>
                  {tr(vendorName)}
                </Badge>
              )}
              {(filters.minPrice !== undefined || filters.maxPrice !== undefined) && (
                <Badge
                  variant="light"
                  size="lg"
                  color={priceInvalid ? "red" : undefined}
                  rightSection={<CloseButton size="xs" aria-label={t("Remove price filter")} onClick={() => update({ minPrice: undefined, maxPrice: undefined })} />}
                >
                  ${filters.minPrice ?? 0} – {filters.maxPrice !== undefined ? `$${filters.maxPrice}` : t("any")}
                </Badge>
              )}
            </Group>
          )}
        </div>

        <Box mt="lg" style={{ opacity: isFetching && !isLoading ? 0.6 : 1, transition: "opacity 0.2s" }}>
          {isLoading && (
            <>
              {slow && (
                <Alert color="tangerine" variant="light" radius="lg" mb="lg" title={t("Waking up the shop…")}>
                  {t("The store runs on free hosting that naps when nobody is around. The first visit can take up to a minute; after that everything is quick.")}
                </Alert>
              )}
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={{ base: "sm", md: "lg" }}>
                {Array.from({ length: 8 }, (_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </SimpleGrid>
            </>
          )}

          {isError && (
            <Alert color="red" radius="lg">
              {t("Couldn't load products. Please try again.")}
            </Alert>
          )}

          {data && data.content.length === 0 && (
            <div className={classes.empty}>
              <img src={avocado} alt="" />
              <Title order={3} mt="lg">
                {t("Nothing on this shelf")}
              </Title>
              <Text c="dimmed" mt={6}>
                {t("Try a different word, or clear the filters to see everything.")}
              </Text>
              {anyFilter && (
                <Button mt="lg" variant="light" onClick={() => { setSearch(""); clear(); }}>
                  {t("Clear all filters")}
                </Button>
              )}
            </div>
          )}

          {data && data.content.length > 0 && (
            <>
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={{ base: "sm", md: "lg" }} verticalSpacing={{ base: "sm", md: "xl" }}>
                {data.content.map((p, i) => (
                  <div key={p.id} className={classes.cardIn} style={{ animationDelay: `${Math.min(i, 11) * 35}ms` }}>
                    <ProductCard
                      product={p}
                      onAdd={(prod) => add(prod)}
                      adding={isPending && pendingProductId === p.id}
                      added={lastAddedId === p.id}
                    />
                  </div>
                ))}
              </SimpleGrid>

              <Stack align="center" gap="sm" mt={48}>
                {data.totalPages > 1 && (
                  <Pagination
                    total={data.totalPages}
                    value={page + 1}
                    onChange={(v) => {
                      setPage(v - 1);
                      scrollToCatalog();
                    }}
                    color="forest"
                  />
                )}
                <Text fz="sm" c="dimmed">
                  {t("Showing {0}–{1} of {2}", from, to, data.totalElements)}
                </Text>
              </Stack>
            </>
          )}
        </Box>
      </Container>
    </>
  );
}
