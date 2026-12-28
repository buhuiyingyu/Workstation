import { memo } from 'react'

// One unit is one sprite pixel. The head, flower and scarf have separate pivots.
function Hood() {
  return (
    <g className="sui-head">
      <g className="sui-flower">
        <path d="M21 17v-3h-4v-2h-2V8h6v1h2v3h1V9h2V7h3v3h-2v2h-2v5z" />
        <path
          fill="#628126"
          d="M16 9h5v1h1v3h-4v-2h-2zm7 4h2v-2h1V9h2v1h-1v2h-2v4h-2z"
        />
        <path fill="#b4d541" d="M16 9h4v1h-2v1h-2z" />
        <g className="sui-bloom">
          <path d="M28 1h5v2h3v5h-3v3h-5V9h-3V4h3z" />
          <path fill="#fffdf0" d="M29 2h3v2h3v3h-3v3h-3V8h-3V5h3z" />
          <path fill="#ffba16" d="M29 5h3v3h-3z" />
        </g>
      </g>
      <path d="M16 15h14v1h3v2h2v2h2v2h2v4h1v6h-2v2h-3v2h-5v2H16v-1h-4v-2H9v-3H7v-3H5v-6h2v-2h2v-2h3v-2h4z" />
      <path
        fill="#e3af8e"
        d="M16 16h14v1h3v2h2v2h2v2h1v4h1v4h-2v2h-3v2h-5v2H16v-1h-4v-2h-2v-3H8v-3H6v-4h2v-2h2v-2h3v-2h3z"
      />
      <path
        fill="var(--sui-cream)"
        d="M16 16h14v1h2v2h2v2h2v2h1v4h2v4h-2v2h-3v2h-5v2H18v-2h-2v-3h-3v-2h-2v-2H8v-2H6v-2h5v-2h3v-2h3v-2h2v-1h-3z"
      />
      <path
        fill="#fffff5"
        d="M16 16h4v1h-2v2h-3v2h-3v2H9v1H6v-1h2v-2h2v-2h3v-2h3z"
      />
      <path d="M26 22h9v2h2v7h-2v2h-4v2H20v-1h-3v-2h-1v-5h2v-2h4v-2h4z" />
      <path fill="#ff8782" d="M18 31h3v2h-3zm15-2h3v2h-3z" />
      <g className="sui-gaze" fill="#ffda57">
        <path className="sui-eyes" d="M22 26h2v5h-2zm9-1h2v5h-2z" />
        <path className="sui-closed" d="M21 30h4v1h-4zm9-1h4v1h-4z" />
      </g>
    </g>
  )
}

function Satchel() {
  return (
    <g>
      <path d="M9 40h7v2h2v11H8v-2H6v-8h3z" />
      <path fill="#a5512b" d="M9 42h6v10H9v-2H7v-6h2z" />
      <path fill="#ec953d" d="M8 44h6v2H8z" />
      <path fill="#ffde68" d="M9 46h2v2H9z" />
    </g>
  )
}

function Notebook({ open }: { open: boolean }) {
  return (
    <g>
      <path d="M31 43h3v-2h6v6h-2v4h-7z" />
      <path fill="#416abd" d="M32 44h3v-2h4v4h-2v4h-5z" />
      <path fill="#fff6dc" d="M32 44h2v-2h5v1h-4v2h-3z" />
      {open && (
        <>
          <path d="M32 43h-4v-2h-7v8h5v2h6z" />
          <path fill="#5085d2" d="M31 44h-4v-2h-5v6h5v2h4z" />
          <path fill="#fff6dc" d="M31 44h-4v-2h-5v2h4v2h5z" />
        </>
      )}
      <path d="M36 46h4v1h1v4h-2v2h-5v-4h2z" />
      <path fill="var(--sui-cream)" d="M37 47h2v1h1v2h-2v2h-3v-2h2z" />
    </g>
  )
}

export default memo(function Xiaosui({
  seated,
  writing,
}: {
  seated: boolean
  writing: boolean
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 42 64"
      shapeRendering="crispEdges"
      fill="#311c33"
    >
      <path fill="#210e2947" d="M10 60h26v1h3v2h-5v1H12v-1H7v-2h3z" />
      <g className="sui-figure">
        {seated ? (
          <g>
            <path d="M12 53h20v-2h7v2h2v8h-9v-3h-3v5h-9v-2h-6v-2h-2z" />
            <path fill="#35528e" d="M13 54h20v4h-6v2H16v-2h-3z" />
            <path fill="#915039" d="M33 52h5v2h2v6h-7zm-12 3h5v2h2v5h-7z" />
            <path fill="#c48351" d="M34 53h3v1h-3zm-12 3h3v1h-3z" />
          </g>
        ) : (
          <g>
            <path d="M13 53h18v5h2v4H22v-6h-2v4h-2v2H9v-4h2v-2h2z" />
            <path
              fill="#884533"
              d="M14 56h5v3h-2v2h-7v-2h2v-2h2zm9 0h7v3h2v2h-9z"
            />
            <path fill="#c57e44" d="M14 56h4v1h-4zm10 0h4v1h-4z" />
          </g>
        )}
        <g transform={seated ? 'translate(0 4)' : undefined}>
          <Satchel />
          <path d="M14 37h15v3h3v8h-1v5h-3v2h-6v-1h-2v2h-8v-2h-2v-4h2v-5h2z" />
          <path
            fill="#365393"
            d="M15 40h15v12h-3v2h-4v-1h-4v2h-6v-2h-2v-2h2v-5h2z"
          />
          <path fill="#5482cc" d="M19 41h10v5H19zm1 7h6v3h-6z" />
          <path fill="#ffbf3b" d="M19 42h2v2h-2zm8 0h2v2h-2z" />
          <path fill="#25335c" d="M15 51h2v3h-2zm4-5h8v1h-8z" />
          <g className="sui-scarf">
            <path d="M16 37H9v-2H3v2H1v4h6v-1h3v1H6v2H4v4h5v-2h3v-2h4z" />
            <path
              fill="#fa6028"
              d="M15 38H8v-2H4v2H2v2h4v-1h5v1h4zm0 3h-3v1H7v2H5v2h3v-2h3v-1h4z"
            />
          </g>
          <path d="M12 36h19v5h-5v1H15v-2h-3z" />
          <path fill="#ff5920" d="M13 37h17v3h-5v1h-9v-2h-3z" />
          <path fill="#ff9741" d="M16 38h9v1h-9z" />
          <Hood />
          <Notebook open={seated || writing} />
          <g className="sui-hand">
            <path d="M14 40h4v3h2v6h-2v2h-6v-2h-1v-6h3z" />
            <path fill="#e1a27e" d="M15 41h2v3h2v4h-2v2h-4v-2h-1v-4h3z" />
            <path
              fill="var(--sui-cream)"
              d="M15 41h2v3h2v3h-3v2h-3v-2h-1v-3h3z"
            />
            {writing && (
              <path fill="#ffbf28" stroke="#311c33" d="M16 43v-8h2v8l-1 2z" />
            )}
          </g>
          <path
            className="sui-spark"
            fill="#fff4a6"
            d="M5 26h2v3h2v2H7v3H5v-3H3v-2h2z"
          />
        </g>
      </g>
    </svg>
  )
})
