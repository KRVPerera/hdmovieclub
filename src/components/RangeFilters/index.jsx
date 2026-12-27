import React, {useEffect, useId, useRef, useState} from 'react'
import PropTypes from 'prop-types'
import Chip from '@material-ui/core/Chip'
import Slider from '@material-ui/core/Slider'

import {Wrapper, Bar, Panel, Field} from './RangeFilters.styles'

// "PG – R", or just "PG" when both ends are the same
const rangeText = (steps, [lo, hi]) => lo === hi ? steps[lo] : `${steps[lo]} – ${steps[hi]}`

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
    const text = isFull ? 'Any' : rangeText(steps, value)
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
 * Age rating and year sliders, folded behind one small pill so they take a single
 * line until needed. While folded, each active range shows as a pill that removes it.
 * `age` and `years` come from useRangeParam.
 */
const RangeFilters = ({ageSteps, age, yearSteps, years, yearLabel = 'Year', ageNote, label = 'Filter by range'}) => {
    const [open, setOpen] = useState(false)
    const toggleRef = useRef(null)
    const panelId = useId()

    const activeRanges = [
        {name: 'Age rating', steps: ageSteps, range: age, shown: age.active && !ageNote},
        {name: yearLabel, steps: yearSteps, range: years, shown: years.active},
    ].filter(({shown}) => shown)

    // The pill disappears once its range is cleared, so keep keyboard focus nearby
    const remove = range => {
        range.clear()
        toggleRef.current?.focus()
    }

    return (
        <Wrapper role="group" aria-label={label}>
            <Bar>
                <Chip
                    ref={toggleRef}
                    label={<>Age &amp; year <span aria-hidden="true">{open ? '▴' : '▾'}</span></>}
                    clickable
                    size="small"
                    aria-expanded={open}
                    aria-controls={open ? panelId : undefined}
                    className="range-chip"
                    onClick={() => setOpen(!open)}
                />
                {!open && activeRanges.map(({name, steps, range}) => {
                    const text = rangeText(steps, range.indexes)
                    return (
                        <Chip
                            key={name}
                            label={<>{text} <span aria-hidden="true">✕</span></>}
                            clickable
                            size="small"
                            aria-label={`Remove ${name} filter: ${text}`}
                            className="range-chip range-chip-active"
                            onClick={() => remove(range)}
                        />
                    )
                })}
            </Bar>
            {open && (
                <Panel id={panelId}>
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
                </Panel>
            )}
        </Wrapper>
    )
}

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
