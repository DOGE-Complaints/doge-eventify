import React from 'react';
import { shallow } from 'enzyme';

import InputText from '../index';

describe('<InputText />', () => {
  it('renders a <input>', () => {
    const renderedComponent = shallow(
      <InputText name="input" onChange={() => {}} />,
    );

    expect(renderedComponent.find('input').node).toBeDefined();
  });

  it('handles changes', () => {
    const onChangeSpy = jest.fn();
    const renderedComponent = shallow(
      <InputText name="input" onChange={onChangeSpy} />,
    );
    renderedComponent.find('input').simulate('change');

    expect(onChangeSpy).toHaveBeenCalled();
  });
});
