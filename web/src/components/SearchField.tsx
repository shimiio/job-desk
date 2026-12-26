import { query, setQuery } from '../lib/filters'

export function SearchField() {
  return (
    <input
      type="search"
      aria-label="Search applications"
      placeholder="Search"
      class="field md:w-64"
      value={query()}
      onInput={(e) => setQuery(e.currentTarget.value)}
    />
  )
}
