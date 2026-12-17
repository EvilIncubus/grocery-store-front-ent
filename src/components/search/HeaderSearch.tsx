import { t, plural, tr } from "@/i18n";
import { useEffect, useState } from "react";
import { Badge, Combobox, Group, Loader, Text, TextInput, useCombobox } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconArrowRight, IconSearch } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { fetchProducts } from "@/api/catalog";
import { Thumb } from "@/components/layout/Thumb";
import { formatMoney } from "@/lib/format";
import classes from "./HeaderSearch.module.css";

const ALL = "__all";
const SUGGESTIONS = 6;

/** Wraps the part of the text that matches the query in <mark>. */
function Highlight({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className={classes.mark}>{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  );
}

/**
 * Header search with live suggestions: typing two or more letters shows matching products with
 * picture and price. Arrow keys move through them, Enter opens one; Enter on its own (or the last row)
 * shows every result in the catalog (?q=).
 */
export function HeaderSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const urlQ = location.pathname === "/" ? params.get("q") ?? "" : "";
  const [value, setValue] = useState(urlQ);
  const [debounced] = useDebouncedValue(value.trim(), 180);
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });

  useEffect(() => {
    setValue(urlQ);
  }, [urlQ]);

  const enabled = debounced.length >= 2;
  const { data, isFetching } = useQuery({
    queryKey: ["search-suggest", debounced],
    queryFn: () => fetchProducts({ q: debounced }, 0, SUGGESTIONS),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const hits = enabled ? data?.content ?? [] : [];
  const total = enabled ? data?.totalElements ?? 0 : 0;

  const showAll = (q: string) => {
    const next = new URLSearchParams(location.pathname === "/" ? params : undefined);
    if (q) next.set("q", q);
    else next.delete("q");
    next.delete("page");
    const search = next.toString();
    navigate({ pathname: "/", search: search ? `?${search}` : "" }, { state: { scrollToCatalog: true } });
  };

  const close = () => {
    combobox.closeDropdown();
    (document.activeElement as HTMLElement | null)?.blur();
  };

  return (
    <form
      className={classes.form}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        close();
        showAll(value.trim());
      }}
    >
      <Combobox
        store={combobox}
        onOptionSubmit={(id) => {
          close();
          if (id === ALL) showAll(value.trim());
          else {
            setValue("");
            navigate(`/product/${id}`);
          }
        }}
        position="bottom-start"
        offset={8}
        radius="lg"
        shadow="lg"
        transitionProps={{ transition: "pop-top-left", duration: 140 }}
      >
        <Combobox.Target>
          <TextInput
            value={value}
            onChange={(e) => {
              setValue(e.currentTarget.value);
              combobox.openDropdown();
              combobox.updateSelectedOptionIndex();
            }}
            onFocus={() => combobox.openDropdown()}
            onBlur={() => combobox.closeDropdown()}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
            placeholder={t("Search milk, croissants, peaches…")}
            aria-label={t("Search products")}
            radius="xl"
            leftSection={<IconSearch size={18} stroke={1.8} />}
            rightSection={isFetching && enabled ? <Loader size={16} color="forest" /> : null}
            classNames={{ input: classes.input }}
            autoComplete="off"
          />
        </Combobox.Target>

        <Combobox.Dropdown hidden={!enabled} className={classes.dropdown} data-testid="search-suggestions">
          <Combobox.Options>
            {hits.length === 0 && !isFetching ? (
              <Combobox.Empty className={classes.empty}>
                <Text fw={650}>{t("Nothing for “{0}”", debounced)}</Text>
                <Text size="sm" c="dimmed">
                  {t("Try a shorter word, like “milk” or “bread”.")}
                </Text>
              </Combobox.Empty>
            ) : null}
            {hits.length > 0 ? (
              <Text className={classes.groupLabel}>{t("Products")}</Text>
            ) : null}
            {hits.map((p) => {
              const soldOut = p.availableQuantity <= 0 || p.status !== "ACTIVE";
              return (
                <Combobox.Option value={String(p.id)} key={p.id} className={classes.option} data-testid="search-suggestion">
                  <Group gap="sm" wrap="nowrap">
                    <Thumb src={p.imageUrl} alt="" size={44} />
                    <div className={classes.text}>
                      <Text fw={650} size="sm" lineClamp={1}>
                        <Highlight text={tr(p.name)} query={debounced} />
                      </Text>
                      <Text size="xs" c="dimmed" lineClamp={1}>
                        {tr(p.productType.name)} · {tr(p.vendor.name)}
                      </Text>
                    </div>
                    {soldOut ? (
                      <Badge size="sm" variant="light" color="gray">
                        {t("Sold out")}
                      </Badge>
                    ) : (
                      <Text className="price" size="sm">
                        {formatMoney(p.price)}
                      </Text>
                    )}
                  </Group>
                </Combobox.Option>
              );
            })}
            {hits.length > 0 ? (
              <Combobox.Option value={ALL} className={classes.all}>
                <Group justify="space-between" wrap="nowrap">
                  <Text size="sm" fw={650}>
                    {t("See all {0}", total)}{" "}{plural(total, "result", "results")}{" "}{t("for “{0}”", debounced)}
                  </Text>
                  <IconArrowRight size={16} />
                </Group>
              </Combobox.Option>
            ) : null}
          </Combobox.Options>
        </Combobox.Dropdown>
      </Combobox>
    </form>
  );
}
