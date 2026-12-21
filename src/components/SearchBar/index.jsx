import React, {useState, useEffect, useRef} from 'react';
import PropTypes from 'prop-types'

// Image
import searchIcon from '../../images/search-icon.svg'
// Styles
import {Wrapper, Content} from './SearchBar.styles'


const SearchBar = ({setSearchTerm, placeholderText, initialValue = ''}) => {
    const [state, setState] = useState(initialValue);
    const initial = useRef(true);

    // Follow outside changes (e.g. browser Back clearing the URL search) without
    // fighting the user's typing, such as a trailing space between words
    useEffect(() => {
        setState(current => (current.trim() === initialValue ? current : initialValue));
    }, [initialValue]);

    useEffect(() => {
        if (initial.current) {
            initial.current = false;
            return;
        }
        const timer = setTimeout(() => {
            setSearchTerm(state);
        }, 500)
        return () => clearTimeout(timer);
    }, [setSearchTerm, state])

    return (
        <Wrapper>
                <Content>
                    <img src={searchIcon} alt='searchIcon'/>
                    <input type='text' placeholder={placeholderText}
                           onChange={event => setState(event.currentTarget.value)}
                           value={state}
                    />
                </Content>
        </Wrapper>
    )
}

SearchBar.propTypes = {
    setSearchTerm: PropTypes.func,
    placeholderText: PropTypes.string,
    initialValue: PropTypes.string,
}

export default SearchBar;