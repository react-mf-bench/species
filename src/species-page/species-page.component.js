import React from "react";
import { Subject } from "rxjs";
import { debounceTime, distinctUntilChanged, switchMap } from "rxjs/operators";
import { fetchWithCache } from "@react-mf/api";
import { Button } from "@react-mf/styleguide";

export default function SpeciesPage() {
  const [term, setTerm] = React.useState("");
  const [species, setSpecies] = React.useState([]);
  const [searching, setSearching] = React.useState(true);
  const searchTerm$ = React.useRef(new Subject()).current;

  React.useEffect(() => {
    // Debounced live search: switchMap drops in-flight responses for stale terms.
    const subscription = searchTerm$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((searchTerm) =>
          searchTerm.length > 0
            ? fetchWithCache(`species?search=${encodeURIComponent(searchTerm)}`)
            : fetchWithCache("species?page=1")
        )
      )
      .subscribe(({ results }) => {
        setSpecies(results);
        setSearching(false);
      });
    return () => subscription.unsubscribe();
  }, [searchTerm$]);

  React.useEffect(() => {
    const subscription = fetchWithCache("species?page=1").subscribe(
      ({ results }) => {
        setSpecies(results);
        setSearching(false);
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  return (
    <div className="mt-16 ml-16">
      <div style={{ marginBottom: "1rem" }}>
        <input
          type="search"
          placeholder="Search species"
          aria-label="Search species"
          value={term}
          onChange={(evt) => {
            setTerm(evt.target.value);
            searchTerm$.next(evt.target.value.trim());
          }}
        />
        <Button
          className="ml-8"
          onClick={() => {
            setTerm("");
            searchTerm$.next("");
          }}
        >
          Clear
        </Button>
      </div>
      {searching ? (
        <div>Loading species...</div>
      ) : species.length === 0 ? (
        <div>No species match.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th align="left">Name</th>
              <th align="left">Classification</th>
              <th align="left">Language</th>
              <th align="left">Lifespan</th>
            </tr>
          </thead>
          <tbody>
            {species.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.classification}</td>
                <td>{s.language}</td>
                <td>{s.average_lifespan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
