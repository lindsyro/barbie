import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router";
import { Notice, PageHeaderBar } from "@/modules/components/index.ts";
import { DollCard, DollMeasurementsModal } from "./components/index.ts";

import { useDolls } from "@/api/dolls.ts";
import type { DollItem } from "@shared/types/dolls.d.ts";
import { searchDolls } from "./utils/searchDolls.ts";
import { getCatalogDollPath } from "./utils/getCatalogDollPath.ts";

import "./dolls.css";
import "../pages.css";

export const Dolls = () => {
  const navigate = useNavigate();
  const { data: dolls = [], isLoading, isError } = useDolls();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedDoll, setSelectedDoll] = useState<DollItem | null>(null);

  // Фильтрация и поиск
  const filteredDolls = useMemo(() => {
    return searchDolls(dolls, searchQuery);
  }, [dolls, searchQuery]);

  const handleSelectDollPatterns = useCallback(
    (doll: DollItem) => navigate(getCatalogDollPath(doll)),
    [navigate],
  );

  const handleCloseModal = useCallback(() => {
    setSelectedDoll(null);
  }, []);

  return (
    <div className="page-container choose-doll-page">
      <PageHeaderBar
        title="Выбрать куклу"
        search={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: "Поиск куклы...",
        }}
      />
      {/* Индикатор загрузки или сетка кукол */}
      {isLoading ? (
        <div className="dolls-empty">
          <p className="dolls-empty__desc">Загрузка кукол из базы данных...</p>
        </div>
      ) : isError ? (
        <Notice
          message={
            "Не удалось загрузить кукол. Проверьте соединение и попробуйте обновить страницу."
          }
        />
      ) : filteredDolls.length === 0 ? (
        <Notice
          message={`По запросу «${searchQuery.trim()}» ничего не найдено.`}
        />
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
