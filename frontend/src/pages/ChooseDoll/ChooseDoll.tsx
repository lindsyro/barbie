import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  Breadcrumbs,
  PageHeader,
  SearchInput,
  DollCard,
  DollMeasurementsModal,
} from "@/components/index.ts";
import { useDolls } from "@/api/dolls.ts";
import type { DollItem } from "../types.ts";
import { searchDolls } from "./searchDolls.ts";
import "./chooseDoll.css";

export const ChooseDoll = () => {
  const navigate = useNavigate();
  const { data: dolls = [], isLoading, isError } = useDolls();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedDoll, setSelectedDoll] = useState<DollItem | null>(null);

  // Фильтрация и поиск
  const filteredDolls = useMemo(() => {
    return searchDolls(dolls, searchQuery);
  }, [dolls, searchQuery]);

  const handleSelectDollPatterns = useCallback(
    (_doll: DollItem) => navigate("/"),
    [navigate],
  );

  const handleCloseModal = useCallback(() => {
    setSelectedDoll(null);
  }, []);

  return (
    <div className="page-container choose-doll-page">
      {/* Верхняя строка: хлебные крошки слева, компактный поиск справа */}
      <div className="page-top-bar">
        <Breadcrumbs
          current="Выбрать куклу"
        />
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Поиск куклы..."
        />
      </div>

      {/* Заголовок страницы */}
      <PageHeader title="Выбрать куклу" />

      {/* Индикатор загрузки или сетка кукол */}
      {isLoading ? (
        <div className="dolls-empty">
          <p className="dolls-empty__desc">Загрузка кукол из базы данных...</p>
        </div>
      ) : isError ? (
        <div className="dolls-empty">
          <h3 className="dolls-empty__title">Не удалось загрузить кукол</h3>
          <p className="dolls-empty__desc">
            Проверьте соединение и попробуйте обновить страницу.
          </p>
        </div>
      ) : filteredDolls.length === 0 ? (
        <div className="dolls-empty">
          <h3 className="dolls-empty__title">Куклы не найдены</h3>
          <p className="dolls-empty__desc">
            По запросу «{searchQuery}» ничего не найдено. Попробуйте изменить
            параметры поиска или сбросить фильтры.
          </p>
        </div>
      ) : (
        <div className="dolls-grid">
          {filteredDolls.map((doll) => (
            <DollCard
              key={doll.id}
              doll={doll}
              onSelectPatterns={handleSelectDollPatterns}
              onOpenMeasurements={setSelectedDoll}
            />
          ))}
        </div>
      )}

      {/* Модальное окно мерок куклы */}
      <DollMeasurementsModal
        doll={selectedDoll}
        onClose={handleCloseModal}
        onSelectPatterns={handleSelectDollPatterns}
      />
    </div>
  );
};

export default ChooseDoll;
