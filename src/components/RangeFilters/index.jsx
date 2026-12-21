import React, {useEffect, useId, useState} from 'react'
import PropTypes from 'prop-types'
import Slider from '@material-ui/core/Slider'

import {Wrapper, Field} from './RangeFilters.styles'

/**
 * One two-handle slider over an ordered list of steps. The handles move freely
 * while dragging; the filter is applied when a handle is released.
 */
const RangeSlider = ({label, steps, indexes, onChange, marks, disabledNote}) => {
    const [value, setValue] = useState(indexes)

    // Follow outside changes (Back/Forward, reset)
    const [lo, hi] = indexes
    useEffect(() => setValue([lo, hi]), [lo, hi])

    const last = steps.length - 1
    const isFull = value[0] === 0 && value[1] === last
    const text = isFull ? 'Any' : value[0] === value[1]
        ? steps[value[0]] : `${steps[value[0]]} – ${steps[value[1]]}`
    const id = useId()

    return (
        <Field>
            <div className="range-label">
                <span id={id}>{label}</span>
                <span>
                    <span className="range-value" aria-live="polite">{disabledNote ? 'Any' : text}</span>
                    {!isFull && !disabledNote && (
                        <button type="button" className="range-reset" onClick={() => onChange([0, last])}>
                            Reset
                        </button>
                    )}
                </span>
            </div>
            <Slider
                value={value}
                min={0}
                max={last}
                step={1}
                marks={marks}
                disabled={Boolean(disabledNote)}
                onChange={(event, next) => setValue(next)}
                onChangeCommitted={(event, next) => onChange(next)}
                valueLabelDisplay="auto"
                valueLabelFormat={i => steps[i]}
                getAriaValueText={i => steps[i]}
                getAriaLabel={i => `${label} ${i === 0 ? 'from' : 'to'}`}
                aria-labelledby={id}
            />
            {disabledNote && <p className="range-note">{disabledNote}</p>}
        </Field>
    )
}

RangeSlider.propTypes = {
    label: PropTypes.string.isRequired,
    steps: PropTypes.arrayOf(PropTypes.string).isRequired,
    indexes: PropTypes.arrayOf(PropTypes.number).isRequired,
    onChange: PropTypes.func.isRequired,
    marks: PropTypes.oneOfType([PropTypes.bool, PropTypes.array]),
    disabledNote: PropTypes.string,
}

// Label every decade-ish point so the year bar stays readable
const yearMarks = years => {
    const span = Number(years[years.length - 1]) - Number(years[0])
    const every = span > 80 ? 25 : span > 30 ? 10 : 5
    return years
        .map((year, i) => ({value: i, year: Number(year)}))
        .filter(({year}, i) => i === 0 || i === years.length - 1 || year % every === 0)
        .filter(({year}, i, list) => i === 0 || i === list.length - 1
            || (year - list[i - 1].year >= every && list[list.length - 1].year - year >= every / 2))
        .map(({value, year}) => ({value, label: String(year)}))
}

/**
 * Side-by-side range sliders for age rating and year.
 * `age` and `years` come from useRangeParam.
 */
const RangeFilters = ({ageSteps, age, yearSteps, years, yearLabel = 'Year', ageNote, label = 'Filter by range'}) => (
    <Wrapper role="group" aria-label={label}>
        <RangeSlider
            label="Age rating"
            steps={ageSteps}
            indexes={age.indexes}
            onChange={age.set}
            marks={ageSteps.map((rating, i) => ({value: i, label: rating}))}
            disabledNote={ageNote}
        />
        <RangeSlider
            label={yearLabel}
            steps={yearSteps}
            indexes={years.indexes}
            onChange={years.set}
            marks={yearMarks(yearSteps)}
        />
    </Wrapper>
)

RangeFilters.propTypes = {
    ageSteps: PropTypes.arrayOf(PropTypes.string).isRequired,
    age: PropTypes.object.isRequired,
    yearSteps: PropTypes.arrayOf(PropTypes.string).isRequired,
    years: PropTypes.object.isRequired,
    yearLabel: PropTypes.string,
    ageNote: PropTypes.string,
    label: PropTypes.string,
}

export default RangeFilters
