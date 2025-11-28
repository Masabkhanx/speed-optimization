import { forwardRef } from 'react';
//import ReactSelect, { Props } from 'react-select';
import dynamic from 'next/dynamic';
import { Props } from 'react-select';
import { selectStyles } from './select.styles';

const ReactSelect = dynamic(() => import('react-select'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="w-6 h-6 border-2 border-t-0 border-r-0 border-gray-500 rounded-full animate-spin" />
    </div>
  ),
});

type Ref = any;

const Select = forwardRef<Ref, Props>((props, ref) => (
  <ReactSelect ref={ref} styles={selectStyles} {...props} />
));

Select.displayName = 'Select';
export default Select;