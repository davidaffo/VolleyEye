import { events as appEvents } from "../app/actions.mjs";
import { createPreviousSkillOptions } from "../domain/previous-skill-options.js";
import { analysisFilterFields } from "./ui/analysis-filter-fields.js";
import { FilterField } from "./ui/FilterField.jsx";

import { useViewStore } from "../hooks/useViewStore.js";

import { filterStore } from "../state/filter-store.mjs";

function changeFilter(id, view, value, checked, event) {
  if (view.changeAction) {
    filterStore.change(id, value, checked);
    return appEvents.runAnalysisFilterAction(view.changeAction, event);
  }
  return view.onChange?.(value, checked, event);
}

export function AnalysisFilter({ id, className }) {
  useViewStore(filterStore);
  const view = filterStore.getView(id);
  const options = (items, groupId) =>
    items.map((option, index) => (
      <label key={index} data-team-scope={option.scope} className={view.triState ? (view.selected.includes(String(option.value)) ? 'filter-option--included' : view.excluded?.includes(String(option.value)) ? 'filter-option--excluded' : 'filter-option--neutral') : undefined}>
        <input
          type={view.type}
          name={view.name}
          value={option.value}
          id={
            view.type === "checkbox" ? groupId + "-" + option.value : undefined
          }
          checked={view.selected.includes(String(option.value))}
          aria-checked={view.triState && view.excluded?.includes(String(option.value)) ? 'mixed' : undefined}
          aria-label={view.triState ? `${option.label}: ${view.selected.includes(String(option.value)) ? 'incluso' : view.excluded?.includes(String(option.value)) ? 'escluso' : 'nessun filtro'}` : undefined}
          onChange={(event) =>
            changeFilter(
              id,
              view,
              String(option.value),
              event.target.checked,
              event.nativeEvent,
            )
          }
        />
        {view.triState && <span className="filter-option__mark" aria-hidden="true">{view.selected.includes(String(option.value)) ? '✓' : view.excluded?.includes(String(option.value)) ? '✕' : '○'}</span>}
        <span>{option.label}</span>
      </label>
    ));
  return (
    <div id={id} className={className}>
      {view.groups.length
        ? view.groups.map((group) => (
            <div className="filter-scope-group" data-team-scope={group.scope} key={group.id}>
              <div className="filter-scope-title">{group.label}</div>
              <div id={group.id} className="analysis-filter__options">
                {options(group.options, group.id)}
              </div>
            </div>
          ))
        : options(view.options, id)}
    </div>
  );
}
export function PreviousSkillSelect({ id }) {
  useViewStore(filterStore);
  const view = filterStore.getView(id);
  return (
    <select
      id={id}
      value={view.value}
      onChange={(event) =>
        changeFilter(
          id,
          view,
          event.target.value,
          event.target.checked,
          event.nativeEvent,
        )
      }
    >
      {(view.options.length ? view.options : createPreviousSkillOptions()).map(
        (option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ),
      )}
    </select>
  );
}

export function AnalysisFilterFields({ fields, group, prefix, extra }) {
  fields ||= analysisFilterFields(group, prefix, extra);
  return fields.map(([id, label, type]) => (
    <FilterField key={id} filterId={id} label={label}>
      {type === "previous" ? (
        <PreviousSkillSelect id={id} />
      ) : (
        <AnalysisFilter id={id} className="analysis-filter__options" />
      )}
    </FilterField>
  ));
}
