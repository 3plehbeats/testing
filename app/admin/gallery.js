import { photos } from "../photos";
import { changePhoto } from "../actions";
export default function Gallery({ data, query }) {
  return (
    <>
      <p>
        Upload a JPG, PNG or WebP up to 5 MB and 30 megapixels. Choose a wide
        logo and a square favicon.
      </p>
      <div className="row g-3">
        {Object.entries(photos(data)).map(([slot, p]) => (
          <div key={slot} id={slot} className="col-lg-6">
            <article className="p-3">
              <img
                loading="lazy"
                src={p.src}
                alt=""
                className={
                  ["logo", "favicon"].includes(slot)
                    ? "galleryPhoto brandPreview"
                    : "galleryPhoto"
                }
              />
              <h3>{p.title}</h3>
              <form action={changePhoto}>
                <input name="slot" value={slot} type="hidden" />
                <input
                  type="file"
                  name="photo"
                  aria-label={"Choose photo for " + p.title}
                  accept="image/jpeg,image/png,image/webp"
                  required
                />
                <button className="mt-2">Upload</button>{" "}
                {p.custom && (
                  <button
                    className="mt-2"
                    formNoValidate
                    name="action"
                    value="restore"
                  >
                    Restore original
                  </button>
                )}
                {query.invalid && (
                  <p className="photoError text-danger" role="alert">
                    Choose a valid photo within the size limits.
                  </p>
                )}
              </form>
            </article>
          </div>
        ))}
      </div>
    </>
  );
}
