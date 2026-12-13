import './MistPageTransition.css'

const MistPageTransition = ({ phase }) => {
  if (!phase) return null

  const { stage, direction } = phase

  return (
    <div
      className={[
        'mist-transition',
        `mist-transition--${stage}`,
        `mist-transition--${direction}`,
      ].join(' ')}
      aria-hidden="true"
    >
      <div className="mist-transition__backdrop" />
      <div className="mist-transition__fog mist-transition__fog--1" />
      <div className="mist-transition__sweep" />
    </div>
  )
}

export default MistPageTransition
