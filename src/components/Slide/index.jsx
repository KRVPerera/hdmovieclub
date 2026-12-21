import React from 'react'
import {Link} from 'react-router-dom'
import PropTypes from "prop-types";

// styles
import {Wrapper, Image, Caption} from './Slide.styles'

const Slide = ({image, alt_message, tvId, clickable}) => {
    const poster = (
        <>
            <Image src={image} alt={"Movie poster missing : '" + alt_message + "'"} loading="lazy"/>
            {alt_message && <Caption>{alt_message}</Caption>}
        </>
    );

    return (
        <Wrapper title={alt_message}>
            {clickable ? <Link to={`/tv/${tvId}`}>{poster}</Link> : poster}
        </Wrapper>
    );
}

Slide.propTypes = {
    image: PropTypes.string,
    alt_message: PropTypes.string,
    tvId: PropTypes.number,
    clickable: PropTypes.bool
}

export default Slide;
