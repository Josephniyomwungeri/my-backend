// src/components/MyComponent.js
import useTranslate from '../hooks/useTranslate';

const MyComponent = () => {
  const welcome = useTranslate('Welcome to our app!');
  const info = useTranslate('Please log in to continue.');

  return (
    <div>
      <h1>{welcome}</h1>
      <p>{info}</p>
    </div>
  );
};

export default MyComponent;
