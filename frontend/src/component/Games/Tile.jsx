const tileColors = {
  2: 'bg-[#eee4da] text-[#776e65]',
  4: 'bg-[#ede0c8] text-[#776e65]',
  8: 'bg-[#f2b179] text-white',
  16: 'bg-[#f59563] text-white',
  32: 'bg-[#f67c5f] text-white',
  64: 'bg-[#f65e3b] text-white',
  128: 'bg-[#edcf72] text-white',
  256: 'bg-[#edcc61] text-white',
  512: 'bg-[#edc850] text-white',
  1024: 'bg-[#edc53f] text-white',
  2048: 'bg-[#edc22e] text-white',
}

function Tile({ tile }) {
  const colorClass = tileColors[tile.value] || 'bg-[#3c3a32] text-white'

  const style = {
    width: 'calc((100% - 36px) / 4)',
    height: 'calc((100% - 36px) / 4)',
    left: `calc(${tile.col} * (((100% - 36px) / 4) + 12px))`,
    top: `calc(${tile.row} * (((100% - 36px) / 4) + 12px))`,
  }

  const fontSizeClass = tile.value >= 1024 ? 'text-3xl' : 'text-4xl'

  return (
    <div
      style={style}
      className={`
        absolute z-10 flex items-center justify-center rounded-2xl
        ${colorClass}
        ${fontSizeClass} font-black shadow-lg
        transition-[left,top] duration-150 ease-out
        ${tile.isNew ? 'animate-tile-pop' : ''}
        ${tile.isMerged ? 'animate-tile-merge' : ''}
      `}
    >
      {tile.value}
    </div>
  )
}

export default Tile
