import { Button } from "@mui/material";

const ButtonField = ({variant='contained',disabled=false,size='medium',color='success',children,type='submit',...rest}) => {
    return (
        <Button {...rest} type={type} variant={variant} disabled={disabled} size={size} color={color}>{children}</Button>
    );
};

export default ButtonField;