import Search from 'lucide-solid/icons/search'
import { query, setQuery } from '../lib/filters'

export function SearchField() {
  return (
    <label class="flex min-h-11 items-center gap-2 rounded-xl px-3 text-muted focus-within:bg-tint">
      <Search size={18} aria-hidden="true" />
      <input
        id="search"
        type="search"
        aria-label="Search applications"
        placeholder="Search"
        class="w-24 bg-transparent text-ink outline-none transition-[width] placeholder:text-muted focus:w-40"
        value={query()}
        onInput={(e) => setQuery(e.currentTarget.value)}
      />
    </label>
  )
}
