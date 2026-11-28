import { useEffect, useState } from 'react'

type FilterComboboxProps = {
  id: string
  label: string
  value: string
  options: string[]
  allLabel: string
  onChange: (value: string) => void
}

function FilterCombobox({ id, label, value, options, allLabel, onChange }: FilterComboboxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState(value === 'all' ? '' : value)

  useEffect(() => {
    setQuery(value === 'all' ? '' : value)
  }, [value])

  const normalizedQuery = query.trim().toLowerCase()
  const filteredOptions = normalizedQuery === ''
    ? options
    : options.filter((option) => option.toLowerCase().includes(normalizedQuery))

  function selectOption(option: string) {
    onChange(option)
    setQuery(option === 'all' ? '' : option)
    setIsOpen(false)
  }

  function handleInputChange(nextQuery: string) {
    setQuery(nextQuery)
    setIsOpen(true)
    onChange(nextQuery.trim() === '' ? 'all' : nextQuery)
  }

  return (
    <div className="event-search-combobox">
      <label htmlFor={id}>
        <span>{label}</span>
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          value={query}
          placeholder={allLabel}
          onChange={(event) => handleInputChange(event.target.value)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
        />
      </label>

      {isOpen && (
        <ul className="event-search-combobox-options">
          <li>
            <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => selectOption('all')}>
              {allLabel}
            </button>
          </li>
          {filteredOptions.map((option) => (
            <li key={option}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectOption(option)}
              >
                {option}
              </button>
            </li>
          ))}
          {filteredOptions.length === 0 && (
            <li className="event-search-combobox-empty">No matches</li>
          )}
        </ul>
      )}
    </div>
  )
}

export default FilterCombobox
